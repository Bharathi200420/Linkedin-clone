const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

const GAME_IDS = ["zip", "wend", "patches", "sudoku"];

function toDateStr(d) {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

async function computeStreak(userId, gameId, playedTodayNow) {
  const [dates] = await pool.query(
    "SELECT play_date FROM puzzle_plays WHERE user_id = ? AND game_id = ? ORDER BY play_date DESC",
    [userId, gameId]
  );
  const dateStrs = new Set(dates.map((d) => toDateStr(d.play_date)));

  let streak = 0;
  let cursor = new Date();
  if (!playedTodayNow) cursor.setDate(cursor.getDate() - 1); // haven't played today yet - streak still counts up through yesterday

  while (true) {
    const key = toDateStr(cursor);
    if (dateStrs.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return streak;
}

router.get("/status", authMiddleware, async (req, res) => {
  try {
    const [todayRows] = await pool.query(
      "SELECT game_id, score FROM puzzle_plays WHERE user_id = ? AND play_date = CURDATE()",
      [req.userId]
    );
    const playedToday = {};
    todayRows.forEach((r) => { playedToday[r.game_id] = r.score; });

    const status = [];
    for (const id of GAME_IDS) {
      const hasPlayedToday = playedToday[id] !== undefined;
      const streak = await computeStreak(req.userId, id, hasPlayedToday);
      status.push({ id, playedToday: hasPlayedToday, score: playedToday[id] ?? null, streak });
    }
    res.json(status);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/:gameId/complete", authMiddleware, async (req, res) => {
  const { gameId } = req.params;
  const { score } = req.body;
  if (!GAME_IDS.includes(gameId)) return res.status(400).json({ message: "Unknown game" });
  try {
    await pool.query(
      "INSERT INTO puzzle_plays (user_id, game_id, play_date, score) VALUES (?, ?, CURDATE(), ?)",
      [req.userId, gameId, score || 0]
    );
    const streak = await computeStreak(req.userId, gameId, true);
    res.status(201).json({ message: "Recorded", streak });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "You already played this today" });
    console.error(err); res.status(500).json({ message: "Server error" });
  }
});

router.get("/:gameId/leaderboard", authMiddleware, async (req, res) => {
  const { gameId } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT pp.score, u.id AS user_id, u.full_name, u.profile_image
       FROM puzzle_plays pp JOIN users u ON u.id = pp.user_id
       WHERE pp.game_id = ? AND pp.play_date = CURDATE()
         AND (pp.user_id = ?
           OR pp.user_id IN (SELECT connected_user_id FROM connections WHERE user_id = ? AND status = 'accepted')
           OR pp.user_id IN (SELECT user_id FROM connections WHERE connected_user_id = ? AND status = 'accepted'))
       ORDER BY pp.score DESC`,
      [gameId, req.userId, req.userId, req.userId]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

module.exports = router;
