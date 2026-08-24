const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT n.*, u.full_name AS from_name, u.profile_image AS from_image
       FROM notifications n LEFT JOIN users u ON u.id = n.from_user_id
       WHERE n.user_id = ? ORDER BY n.created_at DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.patch("/:id/read", authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query("UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?", [req.params.id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Notification not found" });
    res.json({ message: "Marked as read" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.patch("/read-all", authMiddleware, async (req, res) => {
  try {
    await pool.query("UPDATE notifications SET is_read = TRUE WHERE user_id = ?", [req.userId]);
    res.json({ message: "All marked as read" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;
