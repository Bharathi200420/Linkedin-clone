const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");
const { sendResetEmail } = require("../config/email");

const USER_FIELDS = "id, full_name, email, headline, about, location, profile_image, cover_image";
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const googleAudiences = (process.env.GOOGLE_CLIENT_IDS || process.env.GOOGLE_CLIENT_ID)
  .split(",")
  .map((clientId) => clientId.trim())
  .filter(Boolean);

router.post("/register", async (req, res) => {
  const { full_name, email, password } = req.body;
  if (!full_name || !email || !password) return res.status(400).json({ message: "Full name, email, and password are required" });
  if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) return res.status(409).json({ message: "An account with this email already exists" });
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query("INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)", [full_name, email, passwordHash]);
    const token = jwt.sign({ id: result.insertId }, process.env.JWT_SECRET, { expiresIn: "30d" });
    const [rows] = await pool.query(`SELECT ${USER_FIELDS} FROM users WHERE id = ?`, [result.insertId]);
    res.status(201).json({ token, user: rows[0] });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
  try {
    const [rows] = await pool.query(`SELECT ${USER_FIELDS}, password_hash FROM users WHERE email = ?`, [email]);
    if (rows.length === 0) return res.status(401).json({ message: "Invalid email or password" });
    const user = rows[0];
    if (!user.password_hash) return res.status(401).json({ message: "This account uses Google sign-in. Please continue with Google." });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: "Invalid email or password" });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "30d" });
    delete user.password_hash;
    res.json({ token, user });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT ${USER_FIELDS} FROM users WHERE id = ?`, [req.userId]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json({ user: rows[0] });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

// POST /api/auth/forgot-password { email }
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });
  try {
    const [users] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    // Always respond success even if not found, so attackers can't discover valid emails
    if (users.length > 0) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await pool.query("INSERT INTO password_resets (user_id, code, expires_at) VALUES (?, ?, ?)", [users[0].id, code, expiresAt]);
      await sendResetEmail(email, code);
    }
    res.json({ message: "If that email exists, a reset code has been sent." });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

// POST /api/auth/reset-password { email, code, new_password }
router.post("/reset-password", async (req, res) => {
  const { email, code, new_password } = req.body;
  if (!email || !code || !new_password) return res.status(400).json({ message: "Email, code, and new password are required" });
  if (new_password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
  try {
    const [users] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (users.length === 0) return res.status(400).json({ message: "Invalid code or email" });
    const userId = users[0].id;

    const [resets] = await pool.query(
      "SELECT id FROM password_resets WHERE user_id = ? AND code = ? AND used = FALSE AND expires_at > NOW() ORDER BY id DESC LIMIT 1",
      [userId, code]
    );
    if (resets.length === 0) return res.status(400).json({ message: "Invalid or expired code" });

    const passwordHash = await bcrypt.hash(new_password, 10);
    await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
    await pool.query("UPDATE password_resets SET used = TRUE WHERE id = ?", [resets[0].id]);
    res.json({ message: "Password reset successfully" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Server error" }); }
});

// POST /api/auth/google { idToken }
router.post("/google", async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) return res.status(400).json({ message: "idToken is required" });
  try {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: googleAudiences });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name } = payload;

    let [rows] = await pool.query(`SELECT ${USER_FIELDS} FROM users WHERE google_id = ? OR email = ?`, [googleId, email]);
    let userId;
    if (rows.length > 0) {
      userId = rows[0].id;
      await pool.query("UPDATE users SET google_id = ? WHERE id = ?", [googleId, userId]);
    } else {
      const randomPassword = await bcrypt.hash(crypto.randomBytes(16).toString("hex"), 10);
      const [result] = await pool.query(
        "INSERT INTO users (full_name, email, password_hash, google_id) VALUES (?, ?, ?, ?)",
        [name || "LinkedIn User", email, randomPassword, googleId]
      );
      userId = result.insertId;
    }

    const [finalRows] = await pool.query(`SELECT ${USER_FIELDS} FROM users WHERE id = ?`, [userId]);
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "30d" });
    res.json({ token, user: finalRows[0] });
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Google sign-in failed. Please try again." });
  }
});

module.exports = router;
