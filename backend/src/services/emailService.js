const nodemailer = require("nodemailer");
const crypto = require("crypto");



// // توليد رمز OTP عشوائي
// const generateOTP = () => {
//   return crypto.randomInt(100000, 999999).toString(); // مثال: 654321
// };

// إرسال البريد الإلكتروني بالـ OTP
const sendVerificationEmail = async (email, otpCode) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false, // تخطي خطأ الشهادات الذاتية
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify Your Email - OTP Code",
    text: `Your OTP Code is: ${otpCode}. It is valid for 5 minutes.`,
  };

  return transporter.sendMail(mailOptions);
};


module.exports = {sendVerificationEmail };
