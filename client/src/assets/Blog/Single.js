import React, { useState, useEffect } from 'react';
import './Single.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Menu from './Menu';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode'; 

const Single = () => {
  const [post, setPost] = useState({});
  const [currentUserId, setCurrentUserId] = useState(null); 
  const location = useLocation();
  const navigate = useNavigate();
  const postId = location.pathname.split("/")[2]; 

  useEffect(() => {
    
    const token = localStorage.getItem("token");
  
    if (token) {
      const decodedToken = jwtDecode(token); 
      console.log("Decoded Token:", decodedToken); 
      setCurrentUserId(decodedToken.user_id); 
    }
  
    
    const fetchData = async () => {
      try {
        const res = await axios.get(`http://192.168.78.157:5000/getposts/${postId}`);
        console.log("Fetched Post Data:", res.data); 
        setPost(res.data);
        console.log(currentUserId);
      } catch (err) {
        console.log("Error fetching post:", err); 
      }
    };
  
    fetchData();
  }, [postId]);

  const handleDelete = async () => {
    
    if (currentUserId !== post.user_id) {
      alert("You are not authorized to delete this post.");
      
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        console.log("No token found");
        return;
      }

      const res = await axios.delete(`http://192.168.78.157:5000/delete/${postId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Post deleted:", res.data); 
      navigate("/home"); 
    } catch (err) {
      console.error("Error deleting post:", err.response ? err.response.data : err);
    }
  };

  const handleEdit = () => {
    
    if (currentUserId !== post.user_id) {
      alert("You are not authorized to edit this post.");
      return;
    }
  };

  const getText = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent;
  };

  // console.log(currentUserId);
  // console.log(typeof(currentUserId));
  // console.log(post.user_id);
  // console.log(typeof(post.user_id));
  // console.log(currentUserId === post.user_id);

  return (
    <div className="single">
      <div className="content">
        {post.img && <img src={`http://192.168.78.157:5000${post.img}`} alt="Post Image" />}
        <div className="user">
          <div className="info">
            <h1><label htmlFor='username'>Username: </label><span>{post.username}</span></h1>
            <p><label htmlFor='date'>Post Date: </label>{post.date}</p>
          </div>

         
          {currentUserId === post.user_id && (
            <div className="edit">
              <Link to="/write" state={post} onClick={handleEdit}>
                <img
                  src="https://media.istockphoto.com/id/868640314/vector/edit-thin-line-vector-icon.jpg?s=612x612&w=0&k=20&c=-XzezYOSGS4HMqlhgODCTlecExVHtS7LJ2j-zD-q1tU="
                  alt="Edit Icon"
                />
              </Link>
              <img
                onClick={handleDelete}
                src="https://cdn-icons-png.flaticon.com/128/18272/18272749.png"
                alt="Delete Icon"
              />
            </div>
          )}
        </div>
        <h1><label htmlFor='title'>Title: </label>{post.title}</h1>
        <p><label htmlFor='description'><h4>Description:</h4> </label>{post.description}</p>
      </div>
      <Menu />
    </div>
  );
};

export default Single;
