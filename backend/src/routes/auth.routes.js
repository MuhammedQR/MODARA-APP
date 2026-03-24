const express = require("express");
const {
  register,
  login,
  getSession,
  logout,
  getUserInfo,
  verifyEmail,
  verifyOTP,
} = require("../controllers/auth.controller");
const authenticateToken = require("../middleware/auth.middleware");

const router = express.Router();

// 📌 تسجيل مستخدم جديد
router.post("/register", register);

// 📌 تسجيل الدخول
router.post("/login", login);

// 📌 التحقق من الجلسة
router.get("/verify", authenticateToken, getSession);

// 📌 إرسال بريد التحقق
router.post("/verify-email", verifyEmail);

// 📌 التحقق من OTP
router.post("/verify-otp", verifyOTP);

// 📌 تسجيل الخروج
router.post("/logout", logout);

// 📌 الحصول على معلومات المستخدم
router.get("/user", getUserInfo);

module.exports = router;
