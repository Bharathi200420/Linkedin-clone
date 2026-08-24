const nodemailer = require("nodemailer");

let transporter = null;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
}

async function sendResetEmail(toEmail, code) {
  if (!transporter) {
    console.log(`[DEV FALLBACK] Password reset code for ${toEmail}: ${code}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: toEmail,
      subject: "Your password reset code",
      text: `Your password reset code is: ${code}\nThis code expires in 15 minutes.`
    });
  } catch (err) {
    console.log(`[EMAIL FAILED - DEV FALLBACK] Reset code for ${toEmail}: ${code}`);
  }
}

module.exports = { sendResetEmail };
