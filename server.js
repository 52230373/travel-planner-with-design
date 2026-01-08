const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "travel_planner",
  port: 3307
});

db.connect((err) => {
  if (err) {
    console.error("MySQL error:", err);
    return;
  }
  console.log("Connected to MySQL");
});

/* TEST ROUTE */
app.get("/", (req, res) => {
  res.send("Backend working");
});

/* ===================== CONTACT ===================== */
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;

  const sql = "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)";
  db.query(sql, [name, email, message], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json({ success: true, message: "Contact saved" });
  });
});

/* ===================== AUTH ===================== */

/* REGISTER (creates new user) */
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }

  // prevent duplicate emails
  const checkSql = "SELECT id FROM users WHERE email = ?";
  db.query(checkSql, [email], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    if (rows.length > 0) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const sql = "INSERT INTO users (name, email, password, liked_trips) VALUES (?, ?, ?, ?)";
    db.query(sql, [name, email, password, "[]"], (err2, result) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ error: "DB error" });
      }
      res.json({ success: true, userId: result.insertId, message: "User registered" });
    });
  });
});

/* LOGIN */
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const sql = "SELECT id, name, email, liked_trips FROM users WHERE email = ? AND password = ?";
  db.query(sql, [email, password], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // return user object
    res.json({ success: true, user: rows[0] });
  });
});

/* ===================== USERS (optional) ===================== */
/* Keep this if you still use it somewhere, but register is the correct one now */
app.post("/api/users", (req, res) => {
  const { name, email } = req.body;

  const sql = "INSERT INTO users (name, email, liked_trips) VALUES (?, ?, ?)";
  db.query(sql, [name, email, "[]"], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json({ success: true, userId: result.insertId });
  });
});

/* ===================== TRIPS ===================== */

/* GET ALL TRIPS */
app.get("/api/trips", (req, res) => {
  const sql = "SELECT * FROM trips";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json(results);
  });
});

/* ADD TRIP */
app.post("/api/trips", (req, res) => {
  const { user_id, destination, start_date, end_date } = req.body;

  if (!user_id || !destination || !start_date || !end_date) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const sql =
    "INSERT INTO trips (user_id, destination, start_date, end_date) VALUES (?, ?, ?, ?)";

  db.query(sql, [user_id, destination, start_date, end_date], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json({ success: true, tripId: result.insertId });
  });
});

/* GET TRIPS BY USER */
app.get("/api/trips/user/:id", (req, res) => {
  const userId = req.params.id;

  const sql = "SELECT * FROM trips WHERE user_id = ?";
  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json(results);
  });
});

/* ===================== LIKE TRIPS ===================== */
/* saves liked trip ids into users.liked_trips */
app.post("/api/like-trip", (req, res) => {
  const { user_id, trip_id } = req.body;

  if (!user_id || !trip_id) {
    return res.status(400).json({ error: "Missing fields" });
  }

  // 1) get current liked_trips
  const getSql = "SELECT liked_trips FROM users WHERE id = ?";
  db.query(getSql, [user_id], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    let liked = [];
    try {
      liked = rows[0].liked_trips ? JSON.parse(rows[0].liked_trips) : [];
      if (!Array.isArray(liked)) liked = [];
    } catch {
      liked = [];
    }

    // avoid duplicates
    if (!liked.includes(trip_id)) liked.push(trip_id);

    // 2) update
    const updateSql = "UPDATE users SET liked_trips = ? WHERE id = ?";
    db.query(updateSql, [JSON.stringify(liked), user_id], (err2) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ error: "DB error" });
      }
      res.json({ success: true, liked_trips: liked });
    });
  });
});

/* GET LIKED TRIPS FOR USER (returns actual trip objects) */
app.get("/api/liked-trips/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql = "SELECT liked_trips FROM users WHERE id = ?";
  db.query(sql, [userId], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    if (rows.length === 0) return res.status(404).json({ error: "User not found" });

    let likedIds = [];
    try {
      likedIds = rows[0].liked_trips ? JSON.parse(rows[0].liked_trips) : [];
      if (!Array.isArray(likedIds)) likedIds = [];
    } catch {
      likedIds = [];
    }

    if (likedIds.length === 0) return res.json([]);

    // build placeholders (?, ?, ?)
    const placeholders = likedIds.map(() => "?").join(",");
    const tripsSql = `SELECT * FROM trips WHERE id IN (${placeholders})`;

    db.query(tripsSql, likedIds, (err2, trips) => {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ error: "DB error" });
      }
      res.json(trips);
    });
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
