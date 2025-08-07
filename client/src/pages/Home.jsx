import React, { useEffect, useState } from 'react';
import './Home.css';

const Home = () => {
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const token = localStorage.getItem("token");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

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
        setTimeout(() => setMessage(""), 3000);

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

  const handleSaveEdit = async (todoId) => {
    if (!editingText) return;

    const response = await fetch(`http://localhost:3001/api/update-todo/${todoId}`, {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ updatedTodo: editingText }),
    });

    const data = await response.json();
    setMessage(data.message);
    setTimeout(() => setMessage(""), 3000);

    setTodos(prev =>
      prev.map(todo =>
        todo._id === todoId ? { ...todo, todo: editingText } : todo
      )
    );

    setEditingId(null);
    setEditingText("");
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
    setTimeout(() => setMessage(""), 3000);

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
          {editingId === todo._id ? (
            <>
              <input
                type="text"
                className="todo-edit-input"
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
              />
              <div className="todo-actions">
                <button className="save-btn" onClick={() => handleSaveEdit(todo._id)}>
                  Save
                </button>
                <button className="cancel-btn" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="todo-text">{todo.todo}</div>
              <div className="todo-actions">
                <button
                  onClick={() => {
                    setEditingId(todo._id);
                    setEditingText(todo.todo);
                  }}
                >
                  Edit
                </button>
                <button onClick={() => handleDelete(todo._id)}>Delete</button>
              </div>
            </>
          )}
        </div>
      ))}

      <button onClick={handleLogout} className="logout-button">
        Logout
      </button>
    </div>
  );
};

export default Home;
