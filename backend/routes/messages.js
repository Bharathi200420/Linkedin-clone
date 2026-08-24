const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");
const { getIO } = require("../config/socket");

router.get("/conversations", authMiddleware, async (req, res) => {
  try {
    const [connections] = await pool.query(
      `SELECT u.id, u.full_name, u.profile_image
       FROM connections c JOIN users u ON u.id = IF(c.user_id = ?, c.connected_user_id, c.user_id)
       WHERE (c.user_id = ? OR c.connected_user_id = ?) AND c.status = 'accepted'`,
      [req.userId, req.userId, req.userId]
    );
    const results = [];
    for (const conn of connections) {
      const [lastMsgRows] = await pool.query(
        `SELECT content, created_at FROM messages
         WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
         ORDER BY created_at DESC LIMIT 1`,
        [req.userId, conn.id, conn.id, req.userId]
      );
      results.push({
        userId: conn.id, full_name: conn.full_name, profile_image: conn.profile_image,
        lastMessage: lastMsgRows[0]?.content || null, lastMessageTime: lastMsgRows[0]?.created_at || null
      });
    }
    results.sort((a, b) => new Date(b.lastMessageTime || 0) - new Date(a.lastMessageTime || 0));
    res.json(results);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/:otherUserId", authMiddleware, async (req, res) => {
  const otherId = req.params.otherUserId;
  try {
    const [conn] = await pool.query(
      `SELECT id FROM connections WHERE ((user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)) AND status = 'accepted'`,
      [req.userId, otherId, otherId, req.userId]
    );
    if (conn.length === 0) return res.status(403).json({ message: "You are not connected with this user" });
    const [rows] = await pool.query(
      `SELECT id, sender_id, receiver_id, content, created_at FROM messages
       WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?) ORDER BY created_at ASC`,
      [req.userId, otherId, otherId, req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:otherUserId", authMiddleware, async (req, res) => {
  const otherId = req.params.otherUserId;
  const { content } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ message: "Message cannot be empty" });
  try {
    const [conn] = await pool.query(
      `SELECT id FROM connections WHERE ((user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)) AND status = 'accepted'`,
      [req.userId, otherId, otherId, req.userId]
    );
    if (conn.length === 0) return res.status(403).json({ message: "You are not connected with this user" });
    const [result] = await pool.query("INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)", [req.userId, otherId, content.trim()]);
    const io = getIO();
  if (io) io.to(`user:${otherId}`).emit("message:new", { toUserId: Number(otherId), fromUserId: req.userId });
    res.status(201).json({ id: result.insertId });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;

