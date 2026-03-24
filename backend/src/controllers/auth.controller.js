const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { generateToken } = require("../services/jwtService");
const {
  createDatabase,
  connectAndInitTenantDB,
} = require("../services/dbService");
const { generateOTP } = require("../utils/generateOTP");
const { sendVerificationEmail } = require("../services/emailService");

// ✅ Register
const register = async (req, res) => {
  try {
    const { firstName, lastName, phoneNumber, companyName, email, password } =
      req.body;

    if (
      !firstName ||
      !lastName ||
      !phoneNumber ||
      !companyName ||
      !email ||
      !password
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    const user = await User.create({
      firstName,
      lastName,
      phoneNumber,
      companyName,
      email,
      password: hashedPassword,
      otpCode,
      otpExpires,
      isVerified: false,
    });

    await sendVerificationEmail(email, otpCode);

    res.status(201).json({
      message: "User registered successfully. Check your email for OTP.",
      userId: user.id,
    });
  } catch (error) {
    console.error("❌ Error registering user:", error);
    res
      .status(500)
      .json({ message: "Error registering user", error: error.message });
  }
};

// ✅ Login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.isVerified)
      return res
        .status(403)
        .json({ message: "Please verify your email first." });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res.status(401).json({ message: "Invalid password" });

    const token = generateToken(user);

    res.cookie("authToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000,
    });
    
    res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    console.error("❌ Error during login:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ✅ Verify OTP
const verifyOTP = async (req, res) => {
  try {
    const { email, otpCode } = req.body;
    if (!email || !otpCode) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified)
      return res.status(400).json({ message: "User already verified" });

    if (user.otpCode !== otpCode || new Date() > user.otpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const databaseName = `db_${user.id}`;
    await createDatabase(databaseName);
    await connectAndInitTenantDB(databaseName);

    user.isVerified = true;
    user.otpCode = null;
    user.otpExpires = null;
    user.databaseName = databaseName;
    await user.save();

    res.status(200).json({
      message: "Email verified successfully. Database created.",
      databaseName,
    });
  } catch (error) {
    console.error("❌ Error verifying OTP:", error.message);
    res
      .status(500)
      .json({ message: "Error verifying OTP", error: error.message });
  }
};

// ✅ Get Session
const getSession = async (req, res) => {
  try {
    if (!req.user || !req.user.databaseName) {
      return res
        .status(401)
        .json({ message: "Unauthorized - Invalid session" });
    }

    const user = await User.findOne({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "Session valid",
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        companyName: user.companyName,
        email: user.email,
        databaseName: user.databaseName,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching session info:", error.message);
    res
      .status(500)
      .json({ message: "Error fetching session", error: error.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "User is already verified" });
    }

    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    user.otpCode = otpCode;
    user.otpExpires = otpExpires;
    await user.save();

    await sendVerificationEmail(email, otpCode);

    res.status(200).json({ message: "Verification email sent successfully" });
  } catch (error) {
    console.error("❌ Error sending verification email:", error.message);
    res.status(500).json({ message: "Error sending verification email" });
  }
};

// ✅ Logout
const logout = (req, res) => {
  try {
    res.clearCookie("authToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("❌ Error during logout:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ✅ Get User Info
const getUserInfo = async (req, res) => {
  try {
    const token = req.cookies.authToken;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ where: { id: decoded.id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "Session valid",
      user: {
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        companyName: user.companyName,
        email: user.email,
        databaseName: user.databaseName,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching user info:", error.message);
    res.status(401).json({ message: "Invalid or expired session" });
  }
};

module.exports = {
  register,
  verifyEmail,
  login,
  verifyOTP,
  getSession,
  logout,
  getUserInfo,
};
