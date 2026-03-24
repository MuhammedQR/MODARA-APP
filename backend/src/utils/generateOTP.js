const crypto = require("crypto");

// توليد رمز OTP عشوائي
const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

module.exports = { generateOTP };