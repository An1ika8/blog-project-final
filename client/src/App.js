import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './assets/Blog/Home';
import Register from './assets/registration/Register';
import Login from './assets/login/Login';
import Single from './assets/Blog/Single';
import Write from './assets/Blog/Write';
import Navbar from './assets/Components/Navbar';
import Footer from './assets/Components/Footer';
import Logout from './assets/Blog/Logout';


const App = () => {
  const [token, setToken] = useState(null);

  const handleLogin = (token) => {
    setToken(token);
    localStorage.setItem('token', token);
  };
  return (
    <Router>
      <Routes>
        <Route path="/home" element={<><Navbar /><Home /><Footer /></>} />
        <Route path='/register' element={<Register />}></Route>
        <Route path="/logout" element={<Logout />} /> 
        <Route path="/" element={<Login onLogin={handleLogin} />} />
        <Route path='/post/:id' element={<><Navbar /><Single /><Footer /></>}></Route>
        <Route path='/write' element={<><Navbar /><Write /><Footer /></>}></Route>
      </Routes>
    </Router>
  );
}

export default App;
