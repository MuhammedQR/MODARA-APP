const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const auth = async (req, res, next) => {
  try {
    const token = req.cookies.authToken;
    if (!token) {
      return res.status(401).json({ message: "Unauthorized - No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ where: { id: decoded.id } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = {
      id: user.id,
      email: user.email,
      databaseName: user.databaseName,
    };

    next();
  } catch (error) {
    console.error("❌ Authentication error:", error.message);
    return res.status(403).json({ message: "Forbidden - Invalid token" });
  }
};

module.exports = auth;
