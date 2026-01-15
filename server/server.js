import express from "express";
import mysql from "mysql";
import cors from "cors";
import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());
app.use(cors());
app.use(cookieParser());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "blog",
});

db.connect((err) => {
  if (err) {
    console.error("Error connecting to the database:", err);
    return;
  }
  console.log("Connected to the database");
});

const port = 5000;
const secretKey = "tdghutdflklkgtwegbhhder";

app.get("/test", (req, res) => {
  res.json("It works");
});

app.post("/register", (req, res) => {
  const { user_id, username, email, password } = req.body;

  if (!user_id || !username || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).send({ error: "Error hashing password" });

    const query =
      "INSERT INTO users (user_id, username, email, password) VALUES (?, ?, ?, ?)";
    db.query(
      query,
      [user_id, username, email, hashedPassword],
      (err, result) => {
        if (err) return res.status(500).send({ error: "Error creating user" });
        res.status(201).send({ message: "User registered" });
      }
    );
  });
});

app.post("/api/v1/login", (req, res) => {
  const { user_id, password } = req.body;

  const query =
    "SELECT user_id, username, email, password FROM users WHERE user_id = ?";
  db.query(query, [user_id], (err, rows) => {
    if (err || rows.length === 0) {
      console.log("User not found");
      return res.status(404).send({ error: "User not found" });
    }

    const user = rows[0];
    console.log("Stored hash:", user.password);
    console.log("Entered password:", password);

    bcrypt.compare(password, user.password, (err, match) => {
      if (err) {
        console.log("Bcrypt error:", err);
        return res.status(500).send({ error: "Server error" });
      }
      if (!match) {
        console.log("Password mismatch");
        return res.status(401).send({ error: "Invalid credentials" });
      }

      console.log("Login successful");
      const token = jwt.sign(
        { user_id: user.user_id, username: user.username },
        secretKey,
        { expiresIn: "1h" }
      );

      res.status(200).send({ token });
    });
  });
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "./uploads"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + file.originalname);
  },
});

const upload = multer({ storage });

app.get("/getposts", (req, res) => {
  const query = req.query.cat
    ? "SELECT * FROM posts WHERE cat=?"
    : "SELECT * FROM posts";

  db.query(query, [req.query.cat], (err, data) => {
    if (err) {
      console.log(err);
      return res.status(500).send(err);
    }
    return res.status(200).json(data);
  });
});

app.get("/getposts/:id", (req, res) => {
  const query = `SELECT u.user_id, p.id, u.username, p.title, p.description, p.img, p.cat, p.date 
                   FROM users u 
                   JOIN posts p ON u.user_id = p.uid 
                   WHERE p.id = ?`;

  db.query(query, [req.params.id], (err, data) => {
    if (err) {
      return res.status(500).send(err);
    }
    console.log(data[0]);
    if (data.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json(data[0]);
  });
});
app.use("/uploads", express.static(path.join(__dirname, "./uploads")));

app.post("/addPost", upload.single("img"), (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json("Not Authenticated!");

  const token = authHeader.split(" ")[1];
  // console.log("Received token:", token);

  jwt.verify(token, secretKey, (err, userInfo) => {
    if (err) {
      console.log("Token verification error:", err);
      return res.status(403).json("Token is not valid");
    }

    console.log("User info from token:", userInfo);
    console.log(req.file);

    const img = req.file ? req.file.filename : "";
    const imagePath = `/uploads/${req.file.filename}`;
    console.log("Image path:", imagePath); // Log the image path

    const query = `INSERT INTO posts (title, description, img, cat, date, uid) VALUES (?, ?, ?, ?, ?, ?)`;
    const values = [
      req.body.title,
      req.body.description,
      imagePath, // Ensure the path matches the static files configuration
      req.body.cat,
      req.body.date,
      userInfo.user_id,
    ];

    db.query(query, values, (err, data) => {
      if (err) {
        console.error("Insert error:", err);
        return res.status(500).json({ error: "Error creating post" });
      }
      return res.json({ message: "Post has been created" });
    });
  });
});

app.put("/updatePost/:id", upload.single("img"), (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json("Not Authenticated!");

  const token = authHeader.split(" ")[1];

  jwt.verify(token, secretKey, (err, userInfo) => {
    if (err) {
      return res.status(403).json("Token is not valid!");
    }

    const postId = req.params.id;

    // Check if the logged-in user is the owner of the post
    const query = "SELECT * FROM posts WHERE id = ? AND uid = ?";
    db.query(query, [postId, userInfo.user_id], (err, data) => {
      // Proceed with updating the post
      const imagePath = req.file
        ? `/uploads/${req.file.filename}`
        : req.body.img;

      const updateQuery =
        "UPDATE posts SET title = ?, description = ?, img = ?, cat = ? WHERE id = ?";
      const values = [
        req.body.title,
        req.body.description,
        imagePath,
        req.body.cat,
        postId,
      ];

      db.query(updateQuery, values, (err, data) => {
        if (err) {
          return res.status(500).json(err);
        }
        return res.json("Post has been updated.");
      });
    });
  });
});

app.delete("/delete/:id", (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) return res.status(401).json("Not Authenticated!");

  const token = authHeader.split(" ")[1];

  jwt.verify(token, secretKey, (err, userInfo) => {
    if (err) {
      return res.status(403).json("Token is not valid");
    }

    const postId = req.params.id;
    const q = "DELETE FROM posts WHERE id = ? AND uid = ?";
    db.query(q, [postId, userInfo.user_id], (err, data) => {
      if (err) {
        return res
          .status(403)
          .json("You are not authorized to delete this post.");
      }
      return res.json("Post has been deleted");
    });
  });
});
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
