const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

/* ================= CONTACT ================= */
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;

  const sql = "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)";
  db.query(sql, [name, email, message], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Contact saved" });
  });
});

/* ================= USERS ================= */
app.post("/api/users", (req, res) => {
  const { name, email } = req.body;

  const sql = "INSERT INTO users (name, email) VALUES (?, ?)";
  db.query(sql, [name, email], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "User created" });
  });
});

/* ================= TRIPS ================= */
app.post("/api/trips", (req, res) => {
  const { user_id, destination, start_date, end_date } = req.body;

  const sql =
    "INSERT INTO trips (user_id, destination, start_date, end_date) VALUES (?, ?, ?, ?)";

  db.query(sql, [user_id, destination, start_date, end_date], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Trip saved" });
  });
});

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
