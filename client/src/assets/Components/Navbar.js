import React, { useState, useEffect } from 'react';
import './Navbar.css';
import { Link } from 'react-router-dom';
import Logo from "../img/Blog-intro.jpg";
import { jwtDecode } from 'jwt-decode';

const Navbar = () => {
    const [username, setUsername] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            try {
                const decodedToken = jwtDecode(token); // Decode JWT token
                setUsername(decodedToken.username); // Set username from token
            } catch (error) {
                console.error("Error decoding token:", error);
            }
        }
    }, []);

    return (
        <div className='navbar'>
            <div className='container'>
                <div className='logo'>
                    <Link to="/home">
                        <img src={Logo} alt="img" className="img" />
                    </Link>
                </div>
                <div className='links'>
                    <Link className='link' to="/home?cat=art">ART</Link>
                    <Link className='link' to="/home?cat=science">SCIENCE</Link>
                    <Link className='link' to="/home?cat=technology">TECHNOLOGY</Link>
                    <Link className='link' to="/home?cat=cinema">CINEMA</Link>
                    <Link className='link' to="/home?cat=design">DESIGN</Link>
                    <Link className='link' to="/home?cat=food">FOOD</Link>

                    {username ? (
                        <span className='name'>{username}</span>
                    ) : (
                        <span className='name'>Guest</span>
                    )}
                    
                    <span className='logout'><Link to="/logout" className="logout2">Logout</Link></span>
                    <span className='write'><Link to="/write">Write</Link></span>
                </div>
            </div>
        </div>
    );
}

export default Navbar;
