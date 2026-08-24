const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

router.get("/", async (req, res) => {
  const q = (req.query.q || "").trim();
  try {
    let rows;
    if (q) {
      const like = `%${q}%`;
      [rows] = await pool.query("SELECT * FROM jobs WHERE title LIKE ? OR company LIKE ? OR location LIKE ? ORDER BY created_at DESC LIMIT 30", [like, like, like]);
    } else {
      [rows] = await pool.query("SELECT * FROM jobs ORDER BY created_at DESC LIMIT 30");
    }
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/mine", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM jobs WHERE posted_by = ? ORDER BY created_at DESC", [req.userId]);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/", authMiddleware, async (req, res) => {
  const { title, company, location, description } = req.body;
  if (!title) return res.status(400).json({ message: "Title is required" });
  try {
    const [result] = await pool.query("INSERT INTO jobs (posted_by, title, company, location, description) VALUES (?, ?, ?, ?, ?)", [req.userId, title, company || null, location || null, description || null]);
    res.status(201).json({ id: result.insertId });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;
