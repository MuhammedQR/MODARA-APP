const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const getUserInfo = async (req, res) => {
  try {
    const token = req.cookies.authToken; // جلب التوكن من الكوكيز
    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ where: { id: decoded.id } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Session valid",
      user: {
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        companyName: user.companyName,
        email: user.email,
      databaseName: user.databaseName, // ✅ تمرير اسم قاعدة البيانات في الطلبات القادمة

      },
    });
  } catch (error) {
    console.error("Error fetching user info:", error.message);
    res.status(401).json({ message: "Invalid or expired session" });
  }
};

module.exports = {
  getUserInfo,
};
