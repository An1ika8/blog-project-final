import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom"; // Correct import for Link component
import Navbar from "../Components/Navbar";
import './Home.css';
import Footer from "../Components/Footer";
import { useState } from "react";
import axios from "axios";




const Home = () => {
  const [posts, setPosts] = useState([]);
  const location = useLocation();
  const cat = new URLSearchParams(location.search).get("cat"); // Extract category

  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = cat
          ? `http://192.168.78.157:5000/getposts?cat=${cat}`
          : `http://192.168.78.157:5000/getposts`; // Fetch all posts if no category

        const res = await axios.get(url);
        setPosts(res.data);
        console.log(res.data);
      } catch (err) {
        console.log("Error fetching posts:", err);
      }
    };

    fetchData(); // Fetch data regardless of category filter
  }, [cat]);

  const getFirstLine = (text) => {
    return text.split('. ')[0] + '.'; // Get the first sentence
  };

  return (
    <div className="home">
      <div className="posts">
        {posts.length > 0 ? (
          posts.map((post) => (
            <div className="post2" key={post.id}>
              <div className="img3">
                <img src={`http://192.168.78.157:5000${post.img}`} alt={post.title} onError={(e) => {
                  console.log("Image load error:", e);
                  console.log(post.img);

                }} />


              </div>
              <div className="content2">
                <Link to={`/post/${post.id}`} className="title">
                  <h1><label htmlFor="title">Blog Title: </label>{post.title}</h1>
                </Link>
                <h4><label htmlFor="description">Description: </label></h4><p>{getFirstLine(post.description)}</p>
                <Link to={`/post/${post.id}`} className="read-more">
                  Read More
                </Link>
              </div>
            </div>
          ))
        ) : (
          <p>No posts available.</p>
        )}
      </div>

    </div>
  );
};

export default Home;
