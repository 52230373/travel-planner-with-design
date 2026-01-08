import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Login from "./components/Login";
import AddUser from "./components/AddUser";

import Home from "./pages/Home";
import About from "./pages/About";
import Features from "./pages/Features";
import Contact from "./pages/Contact";
import DestinationDetails from "./pages/DestinationDetails";
import NotFound from "./pages/NotFound";

function App() {
  const [theme, setTheme] = useState("light");

  // simple login: keep user in localStorage
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    document.body.classList.remove("body-light", "body-dark");
    document.body.classList.add(theme === "light" ? "body-light" : "body-dark");
  }, [theme]);

  // simple logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <div className={`app app-${theme}`}>
      <Navbar theme={theme} onToggleTheme={toggleTheme} user={user} onLogout={handleLogout} />

      <div className="container my-4">
        <Routes>
          {/* If not logged in, always go to login first */}
          <Route
            path="/login"
            element={user ? <Navigate to="/" /> : <Login setUser={setUser} />}
          />

          {/* Protected routes */}
          <Route
            path="/"
            element={user ? <Home user={user} /> : <Navigate to="/login" />}
          />
          <Route
            path="/about"
            element={user ? <About /> : <Navigate to="/login" />}
          />
          <Route
            path="/features"
            element={user ? <Features /> : <Navigate to="/login" />}
          />
          <Route
            path="/contact"
            element={user ? <Contact /> : <Navigate to="/login" />}
          />
          <Route
            path="/destination/:id"
            element={user ? <DestinationDetails /> : <Navigate to="/login" />}
          />

          {/* AddUser page (optional route) */}
          <Route
            path="/add-user"
            element={user ? <AddUser /> : <Navigate to="/login" />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <footer className="text-center text-muted py-3">
        <small>© {new Date().getFullYear()} TravelBuddy – Simple Travel Planner</small>
      </footer>
    </div>
  );
}

export default App;
