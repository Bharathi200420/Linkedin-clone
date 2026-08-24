const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");
const upload = require("../config/upload");

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, full_name, headline, profile_image, cover_image, about, location FROM users WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/:id/suggestions", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.headline, u.profile_image
       FROM users u
       WHERE u.id != ?
         AND u.id NOT IN (
           SELECT connected_user_id FROM connections WHERE user_id = ?
           UNION
           SELECT user_id FROM connections WHERE connected_user_id = ?
         )
       LIMIT 10`,
      [req.params.id, req.params.id, req.params.id]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:id/view", authMiddleware, async (req, res) => {
  const viewedId = req.params.id;
  if (String(req.userId) === String(viewedId)) return res.json({ message: "Self view ignored" });
  try {
    await pool.query("INSERT INTO profile_views (viewed_user_id, viewer_user_id) VALUES (?, ?)", [viewedId, req.userId]);
    res.status(201).json({ message: "View recorded" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/:id/stats", async (req, res) => {
  const userId = req.params.id;
  try {
    const [[viewsRow]] = await pool.query("SELECT COUNT(*) AS profile_views FROM profile_views WHERE viewed_user_id = ?", [userId]);
    const [[impressionsRow]] = await pool.query(
      `SELECT (SELECT COUNT(*) FROM post_likes pl JOIN posts p ON p.id = pl.post_id WHERE p.user_id = ?) +
              (SELECT COUNT(*) FROM post_comments pc JOIN posts p ON p.id = pc.post_id WHERE p.user_id = ?) AS post_impressions`,
      [userId, userId]
    );
    res.json({ profileViews: viewsRow.profile_views, postImpressions: impressionsRow.post_impressions });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.put("/me", authMiddleware, async (req, res) => {
  const { headline, about, location, full_name } = req.body;
  try {
    await pool.query(
      "UPDATE users SET headline = COALESCE(?, headline), about = COALESCE(?, about), location = COALESCE(?, location), full_name = COALESCE(?, full_name) WHERE id = ?",
      [headline, about, location, full_name, req.userId]
    );
    const [rows] = await pool.query("SELECT id, full_name, email, headline, about, location, profile_image, cover_image FROM users WHERE id = ?", [req.userId]);
    res.json({ user: rows[0] });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/me/photo", authMiddleware, upload.single("image"), async (req, res) => {
  const type = req.query.type === "cover" ? "cover_image" : "profile_image";
  if (!req.file) return res.status(400).json({ message: "No image uploaded" });
  const url = `/uploads/${req.file.filename}`;
  try {
    await pool.query(`UPDATE users SET ${type} = ? WHERE id = ?`, [url, req.userId]);
    res.status(201).json({ url });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.delete("/me/photo", authMiddleware, async (req, res) => {
  const type = req.query.type === "cover" ? "cover_image" : "profile_image";
  try {
    await pool.query(`UPDATE users SET ${type} = NULL WHERE id = ?`, [req.userId]);
    res.json({ message: "Photo removed" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.delete("/me", authMiddleware, async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE id = ?", [req.userId]);
    res.json({ message: "Account deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;
