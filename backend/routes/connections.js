const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");
const { getIO } = require("../config/socket");

async function notify(targetUserId, actorId, message) {
  await pool.query(
    "INSERT INTO notifications (user_id, type, from_user_id, message) VALUES (?, 'connection', ?, ?)",
    [targetUserId, actorId, message]
  );
  const io = getIO();
  if (io) io.to(`user:${targetUserId}`).emit("notification:new", { userId: Number(targetUserId) });
}

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id AS connection_id, u.id, u.full_name, u.headline, u.profile_image
       FROM connections c
       JOIN users u ON u.id = IF(c.user_id = ?, c.connected_user_id, c.user_id)
       WHERE (c.user_id = ? OR c.connected_user_id = ?) AND c.status = 'accepted'
       ORDER BY c.created_at DESC`,
      [req.userId, req.userId, req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/me/pending", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id AS connection_id, u.id, u.full_name, u.headline, u.profile_image
       FROM connections c JOIN users u ON u.id = c.user_id
       WHERE c.connected_user_id = ? AND c.status = 'pending'
       ORDER BY c.created_at DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/count/:userId", async (req, res) => {
  try {
    const [[row]] = await pool.query(
      `SELECT COUNT(*) AS count FROM connections WHERE (user_id = ? OR connected_user_id = ?) AND status = 'accepted'`,
      [req.params.userId, req.params.userId]
    );
    res.json({ count: row.count });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/status/:targetUserId", authMiddleware, async (req, res) => {
  const targetId = req.params.targetUserId;
  try {
    const [rows] = await pool.query(
      `SELECT id, user_id, status FROM connections
       WHERE (user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)`,
      [req.userId, targetId, targetId, req.userId]
    );
    if (rows.length === 0) return res.json({ status: "none" });
    const row = rows[0];
    if (row.status === "accepted") return res.json({ status: "connected", connectionId: row.id });
    if (row.user_id === Number(req.userId)) return res.json({ status: "pending_sent", connectionId: row.id });
    return res.json({ status: "pending_received", connectionId: row.id });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/request", authMiddleware, async (req, res) => {
  const { target_user_id } = req.body;
  if (!target_user_id) return res.status(400).json({ message: "target_user_id is required" });
  if (Number(target_user_id) === req.userId) return res.status(400).json({ message: "You can't connect with yourself" });
  try {
    const [existing] = await pool.query(
      `SELECT id FROM connections WHERE (user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)`,
      [req.userId, target_user_id, target_user_id, req.userId]
    );
    if (existing.length > 0) return res.status(409).json({ message: "A connection or request already exists" });

    const [result] = await pool.query(
      "INSERT INTO connections (user_id, connected_user_id, status) VALUES (?, ?, 'pending')",
      [req.userId, target_user_id]
    );
    const [[actor]] = await pool.query("SELECT full_name FROM users WHERE id = ?", [req.userId]);
    await notify(target_user_id, req.userId, `${actor.full_name} sent you a connection request`);
    res.status(201).json({ id: result.insertId, status: "pending_sent" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/accept", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT user_id FROM connections WHERE id = ? AND connected_user_id = ? AND status = 'pending'", [req.params.id, req.userId]);
    if (rows.length === 0) return res.status(404).json({ message: "Request not found" });
    await pool.query("UPDATE connections SET status = 'accepted' WHERE id = ?", [req.params.id]);
    const [[actor]] = await pool.query("SELECT full_name FROM users WHERE id = ?", [req.userId]);
    await notify(rows[0].user_id, req.userId, `${actor.full_name} accepted your connection request`);
    res.json({ message: "Connection accepted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/reject", authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM connections WHERE id = ? AND connected_user_id = ? AND status = 'pending'", [req.params.id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Request not found" });
    res.json({ message: "Request rejected" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM connections WHERE id = ? AND (user_id = ? OR connected_user_id = ?)", [req.params.id, req.userId, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Connection not found" });
    res.json({ message: "Connection removed" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;

