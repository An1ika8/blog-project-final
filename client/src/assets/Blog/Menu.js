import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Menu.css";
import axios from "axios";

const Menu = () => {
  const [posts, setPosts] = useState([]); // State to store posts

  // Fetch all posts when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://192.168.78.157:5000/getposts");
        setPosts(res.data); // Set fetched posts to state
      } catch (err) {
        console.log("Error fetching posts:", err);
      }
    };

    fetchData(); // Call the function to fetch data
  }, []); // Empty dependency array ensures this runs only once when the component mounts

  return (
    <div className="menu">
      <h1>Other posts you may like</h1>
      {posts.length > 0 ? (
        posts.map((post) => (
          <div className="post" key={post.id}>
            <img
              src={`http://192.168.78.157:5000${post.img}`}
              alt=""
              className="img"
            />
            <h2>{post.title}</h2>
            <Link to={`/post/${post.id}`} className="read-more2">
              Read More
            </Link>
          </div>
        ))
      ) : (
        <p>Loading posts........</p>
      )}
    </div>
  );
};

export default Menu;
