import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css'; // <-- Importă stilurile aici

const Login = () => {
  const [userData, setUserData] = useState({
    email: '',
    password: '',
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch("http://localhost:3001/api/auth/login", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (data.token) {
  setMessage("User logged in successfully");
  window.localStorage.setItem("token", data.token);

  setTimeout(() => {
    setMessage("");
    window.location.href = "/";
  }, 2000); // după 2 secunde dispare mesajul și redirecționează
} else {
  setMessage(data.message || "Login failed");
  setTimeout(() => setMessage(""), 3000);
}

  };

  return (
    <div className="login-container">
      {message && <div className="custom-message">{message}</div>}
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          name="email"
          value={userData.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          placeholder="Password"
          name="password"
          value={userData.password}
          onChange={handleChange}
          required
        />
        <button type="submit">Login</button>
        <div className="register-link">
          Don't have an account? <Link to="/register">Register</Link>
        </div>
      </form>
    </div>
  );
};

export default Login;