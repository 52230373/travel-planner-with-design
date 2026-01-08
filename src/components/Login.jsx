import React, { useState } from "react";

function Login({ setUser }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const start = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      alert("Fill in both fields");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/api/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name, email })
});


      const data = await response.json();

      if (!response.ok) {
        alert("Server error");
        return;
      }

      const newUser = { id: data.userId, name, email };
      localStorage.setItem("user", JSON.stringify(newUser));
      setUser(newUser);
    } catch (err) {
      console.log(err);
      alert("Backend not running");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "80px" }}>
      <h1>Login / Register</h1>

      <form onSubmit={start} style={{ marginTop: "20px" }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="name"
          style={{ padding: "6px", marginRight: "10px" }}
        />

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email"
          style={{ padding: "6px", marginRight: "10px" }}
        />

        <button type="submit" style={{ padding: "6px 14px" }}>
          Start
        </button>
      </form>
    </div>
  );
}

export default Login;
