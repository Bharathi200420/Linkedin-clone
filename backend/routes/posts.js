const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");
const upload = require("../config/upload");
const { getIO } = require("../config/socket");

const FEED_SELECT = `
  SELECT p.id, p.content, p.media_url, p.created_at, p.repost_of,
         u.id AS user_id, u.full_name, u.headline, u.profile_image,
         ro.id AS original_id, ro.content AS original_content, ro.media_url AS original_media_url,
         ou.id AS original_user_id, ou.full_name AS original_full_name, ou.headline AS original_headline, ou.profile_image AS original_profile_image,
         (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) AS like_count,
         (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) AS comment_count,
         (SELECT COUNT(*) FROM post_reposts WHERE post_id = p.id) AS repost_count
  FROM posts p
  JOIN users u ON u.id = p.user_id
  LEFT JOIN posts ro ON ro.id = p.repost_of
  LEFT JOIN users ou ON ou.id = ro.user_id
`;

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`${FEED_SELECT} ORDER BY p.created_at DESC`);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(`${FEED_SELECT} WHERE p.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Post not found" });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/user/:userId", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.id, p.content, p.media_url, p.created_at, p.repost_of,
             (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) AS like_count,
             (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) AS comment_count,
             (SELECT COUNT(*) FROM post_reposts WHERE post_id = p.id) AS repost_count
      FROM posts p WHERE p.user_id = ? ORDER BY p.created_at DESC
    `, [req.params.userId]);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/:id/comments", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.comment, c.created_at, u.id AS user_id, u.full_name, u.profile_image
       FROM post_comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/upload", authMiddleware, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No image uploaded" });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

router.post("/", authMiddleware, async (req, res) => {
  const { content, media_url, visibility, scheduled_at } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO posts (user_id, content, media_url, visibility, scheduled_at) VALUES (?, ?, ?, ?, ?)",
      [req.userId, content, media_url || null, visibility || "anyone", scheduled_at || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.put("/:id", authMiddleware, async (req, res) => {
  const { content } = req.body;
  try {
    const [rows] = await pool.query("SELECT user_id FROM posts WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Post not found" });
    if (rows[0].user_id !== req.userId) return res.status(403).json({ message: "Not authorized to edit this post" });
    await pool.query("UPDATE posts SET content = ? WHERE id = ?", [content, req.params.id]);
    res.json({ message: "Post updated" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT user_id FROM posts WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Post not found" });
    if (rows[0].user_id !== req.userId) return res.status(403).json({ message: "Not authorized to delete this post" });
    await pool.query("DELETE FROM posts WHERE id = ?", [req.params.id]);
    res.json({ message: "Post deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

async function notify(pool, targetUserId, actorId, type, message, postId = null) {
  if (Number(targetUserId) === Number(actorId)) return;
  await pool.query("INSERT INTO notifications (user_id, type, from_user_id, post_id, message) VALUES (?, ?, ?, ?, ?)", [targetUserId, type, actorId, postId, message]);
  const io = getIO();
  if (io) io.to(`user:${targetUserId}`).emit("notification:new", { userId: Number(targetUserId) });
}

router.post("/:id/like", authMiddleware, async (req, res) => {
  const postId = req.params.id;
  try {
    const [existing] = await pool.query("SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?", [postId, req.userId]);
    if (existing.length > 0) {
      await pool.query("DELETE FROM post_likes WHERE post_id = ? AND user_id = ?", [postId, req.userId]);
      return res.json({ liked: false });
    }
    await pool.query("INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)", [postId, req.userId]);
    const [[post]] = await pool.query("SELECT user_id FROM posts WHERE id = ?", [postId]);
    const [[actor]] = await pool.query("SELECT full_name FROM users WHERE id = ?", [req.userId]);
    if (post) await notify(pool, post.user_id, req.userId, "like", `${actor.full_name} liked your post`, postId);
    res.json({ liked: true });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/comment", authMiddleware, async (req, res) => {
  const { comment } = req.body;
  const postId = req.params.id;
  try {
    await pool.query("INSERT INTO post_comments (post_id, user_id, comment) VALUES (?, ?, ?)", [postId, req.userId, comment]);
    const [[post]] = await pool.query("SELECT user_id FROM posts WHERE id = ?", [postId]);
    const [[actor]] = await pool.query("SELECT full_name FROM users WHERE id = ?", [req.userId]);
    if (post) await notify(pool, post.user_id, req.userId, "comment", `${actor.full_name} commented on your post`, postId);
    res.status(201).json({ message: "Comment added" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/repost", authMiddleware, async (req, res) => {
  const postId = req.params.id;
  try {
    const [[targetPost]] = await pool.query("SELECT id, repost_of FROM posts WHERE id = ?", [postId]);
    if (!targetPost) return res.status(404).json({ message: "Post not found" });
    const rootId = targetPost.repost_of || targetPost.id; // always repost the original, never a repost-of-repost

    const [existing] = await pool.query("SELECT id FROM posts WHERE user_id = ? AND repost_of = ?", [req.userId, rootId]);
    if (existing.length > 0) return res.status(409).json({ message: "You already reposted this" });

    const [result] = await pool.query("INSERT INTO posts (user_id, content, repost_of) VALUES (?, '', ?)", [req.userId, rootId]);
    await pool.query("INSERT INTO post_reposts (post_id, user_id) VALUES (?, ?)", [rootId, req.userId]);

    const [[post]] = await pool.query("SELECT user_id FROM posts WHERE id = ?", [rootId]);
    const [[actor]] = await pool.query("SELECT full_name FROM users WHERE id = ?", [req.userId]);
    if (post) await notify(pool, post.user_id, req.userId, "repost", `${actor.full_name} reposted your post`, rootId);

    res.status(201).json({ id: result.insertId, message: "Reposted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;

