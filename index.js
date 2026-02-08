const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Test route
app.get("/", (req, res) => {
  res.send("car booking backend running");
});

// 🔐 SEND OTP API
app.post("/send-otp", async (req, res) => {
  const { mobile } = req.body;

  if (!mobile) {
    return res.status(400).json({ message: "Mobile number is required" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000);

  try {
    await pool.query(
      `
      INSERT INTO users (mobile_number, otp, otp_expiry)
      VALUES ($1, $2, NOW() + INTERVAL '5 minutes')
      ON CONFLICT (mobile_number)
      DO UPDATE SET
        otp = $2,
        otp_expiry = NOW() + INTERVAL '5 minutes'
      `,
      [mobile, otp]
    );

    // TEMP: print OTP in terminal
    console.log("OTP for", mobile, ":", otp);

    res.json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔓 VERIFY OTP API
app.post("/verify-otp", async (req, res) => {
  const { mobile, otp } = req.body;

  if (!mobile || !otp) {
    return res.status(400).json({ message: "Mobile and OTP required" });
  }

  try {
    const result = await pool.query(
      `
      SELECT user_id FROM users
      WHERE mobile_number = $1
        AND otp = $2
        AND otp_expiry > NOW()
      `,
      [mobile, otp]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ message: "Invalid or expired OTP" });
    }

    // Clear OTP after success
    await pool.query(
      `UPDATE users SET otp = NULL, otp_expiry = NULL WHERE mobile_number = $1`,
      [mobile]
    );

    res.json({
      message: "OTP verified successfully",
      user_id: result.rows[0].user_id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// ▶️ Start server
app.listen(3000, () => {
  console.log("server is running on 3000");
});