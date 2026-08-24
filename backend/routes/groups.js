const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

router.get("/", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT g.id, g.name, g.description,
              (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) AS member_count,
              EXISTS(SELECT 1 FROM group_members WHERE group_id = g.id AND user_id = ?) AS joined
       FROM groups_table g ORDER BY g.created_at DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/", authMiddleware, async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: "Group name is required" });
  try {
    const [result] = await pool.query("INSERT INTO groups_table (name, description, created_by) VALUES (?, ?, ?)", [name, description || null, req.userId]);
    await pool.query("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)", [result.insertId, req.userId]);
    res.status(201).json({ id: result.insertId });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/join", authMiddleware, async (req, res) => {
  try {
    await pool.query("INSERT IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)", [req.params.id, req.userId]);
    res.status(201).json({ message: "Joined" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/leave", authMiddleware, async (req, res) => {
  try {
    await pool.query("DELETE FROM group_members WHERE group_id = ? AND user_id = ?", [req.params.id, req.userId]);
    res.json({ message: "Left group" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;
