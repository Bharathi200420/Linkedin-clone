const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET /api/search?q=... -> real users and posts from MySQL
router.get("/", async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json({ users: [], posts: [] });

  const like = `%${q}%`;
  try {
    const [users] = await pool.query(
      `SELECT id, full_name, headline, profile_image
       FROM users
       WHERE full_name LIKE ? OR headline LIKE ?
       LIMIT 15`,
      [like, like]
    );

    const [posts] = await pool.query(
      `SELECT p.id, p.content, p.media_url, p.created_at,
              u.id AS user_id, u.full_name, u.headline, u.profile_image
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.content LIKE ?
       ORDER BY p.created_at DESC
       LIMIT 15`,
      [like]
    );

    res.json({ users, posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
