import React, { useEffect, useState } from 'react';
import './Home.css';

const Home = () => {
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const token = localStorage.getItem("token");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const getTodos = async () => {
      const response = await fetch("http://localhost:3001/api/read-todos", {
        method: "GET",
        headers: {
          authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      setTodos(data.todos);
    };

    getTodos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3001/api/create-todo", {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ todo }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessage(data.message);
        setTimeout(() => setMessage(""), 3000); // dispare după 3 secunde

        const getTodos = await fetch("http://localhost:3001/api/read-todos", {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const updated = await getTodos.json();
        setTodos(updated.todos);
      } else {
        console.error("Error creating entry:", response.status);
      }
    } catch (error) {
      console.error("Error creating entry:", error);
    }

    setTodo("");
  };

  const handleEdit = async (todoId) => {
    const updatedTodo = prompt("Update your entry");
    if (!updatedTodo) return;

    const response = await fetch(`http://localhost:3001/api/update-todo/${todoId}`, {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ updatedTodo }),
    });

    const data = await response.json();
    setMessage(data.message);
    setTimeout(() => setMessage(""), 3000); // dispare după 3 secunde

    setTodos(prev =>
      prev.map(todo =>
        todo._id === todoId ? { ...todo, todo: updatedTodo } : todo
      )
    );
  };

  const handleDelete = async (todoId) => {
    const response = await fetch(`http://localhost:3001/api/delete-todo/${todoId}`, {
      method: "DELETE",
      headers: {
        authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    setMessage(data.message);
    setTimeout(() => setMessage(""), 3000); // dispare după 3 secunde

    setTodos(prev => prev.filter(todo => todo._id !== todoId));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="home-container">
      {message && <div className="custom-message">{message}</div>}
      <form onSubmit={handleSubmit} className="todo-form">
        <input
          type="text"
          placeholder="Create an entry"
          value={todo}
          onChange={(e) => setTodo(e.target.value)}
        />
        <button type="submit">Submit</button>
      </form>

      {todos.map((todo) => (
        <div key={todo._id} className="todo-item">
          <div className="todo-text">{todo.todo}</div>
          <div className="todo-actions">
            <button onClick={() => handleEdit(todo._id)}>Edit</button>
            <button onClick={() => handleDelete(todo._id)}>Delete</button>
          </div>
        </div>
      ))}

      <button onClick={handleLogout} className="logout-button">
        Logout
      </button>
    </div>
  );
};

export default Home;
