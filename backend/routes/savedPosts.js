const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.content, p.media_url, p.created_at, u.id AS user_id, u.full_name, u.headline, u.profile_image
       FROM saved_posts sp JOIN posts p ON p.id = sp.post_id JOIN users u ON u.id = p.user_id
       WHERE sp.user_id = ? ORDER BY sp.created_at DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/", authMiddleware, async (req, res) => {
  const { post_id } = req.body;
  if (!post_id) return res.status(400).json({ message: "post_id is required" });
  try {
    await pool.query("INSERT IGNORE INTO saved_posts (user_id, post_id) VALUES (?, ?)", [req.userId, post_id]);
    res.status(201).json({ message: "Saved" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.delete("/:postId", authMiddleware, async (req, res) => {
  try {
    await pool.query("DELETE FROM saved_posts WHERE user_id = ? AND post_id = ?", [req.userId, req.params.postId]);
    res.json({ message: "Removed" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;
