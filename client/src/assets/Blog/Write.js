import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import "./Write.css";

const Write = () => {
  const state = useLocation().state;
  const navigate = useNavigate();
  const [value, setValue] = useState(state?.description || "");
  const [title, setTitle] = useState(state?.title || "");
  const [file, setFile] = useState(null);
  const [cat, setCat] = useState(state?.cat || "");

  const handleClick = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    console.log("Token:", token); // Log the token to verify

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", value);
    formData.append("cat", cat);
    if (file) {
      formData.append("img", file);
    }
    if (!state) {
      formData.append("date", moment().format("YYYY-MM-DD HH:mm:ss"));
    }

    try {
      let response;
      if (state) {
        // Update Post
        response = await axios.put(
          `http://192.168.78.157:5000/updatePost/${state.id}`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      } else {
        // Create New Post
        response = await axios.post(
          "http://192.168.78.157:5000/addPost",
          formData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }

      console.log("Response:", response);
      alert("Post saved successfully!");
      navigate("/home");
    } catch (err) {
      console.error("Error:", err.response || err);
      alert("Error saving post.");
    }
  };

  return (
    <div className="add">
      <div className="content3">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Description"
          rows="10"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>

      <div className="menu2">
        <div className="item2">
          <h1>Publish</h1>
          <span>
            <b>Status:</b> Draft
          </span>
          <span>
            <b>Visibility:</b> Public
          </span>
          <input
            type="file"
            id="file"
            name="file"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: "none" }}
          />
          <label htmlFor="file" className="upload">
            Upload Image
          </label>
          <div className="buttons">
            <button>Save as Draft</button>
            <button onClick={handleClick}>Publish</button>
          </div>
        </div>

        <div className="item">
          <h1>Category</h1>
          {["art", "science", "technology", "cinema", "design", "food"].map(
            (category) => (
              <label key={category}>
                <input
                  type="radio"
                  checked={cat === category}
                  name="cat"
                  value={category}
                  onChange={(e) => setCat(e.target.value)}
                />
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </label>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default Write;
