const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const authenticateToken = require("./middleware/auth.middleware");

const authRoutes = require("./routes/auth.routes");
// const userRoutes = require("./routes/userRoutes");
const tenantsRoutes = require("./userDBs/routes/tenantsRoutes");
const propertyRoutes = require("./userDBs/routes/propertyRoutes");
const unitRoutes = require("./userDBs/routes/unitRoutes");
const subUnitRoutes = require("./userDBs/routes/subUnitRoutes");
const contractRoutes = require("./userDBs/routes/contractRoutes");
const paymentRoutes = require("./userDBs/routes/paymentRoutes");

const { connectAndSyncCentralDB } = require("./config/database");

const app = express();

// Middlewares
app.use(express.json());
app.use(bodyParser.json());
app.use(cookieParser());

// ✅ CORS Config
// ✅ CORS Config
const allowedOrigins = [
  "http://localhost:3000",
  // "http://192.168.1.103:3000",
  "http://192.168.1.106:3000",
  "http://192.168.0.139:3000",
  "http://172.16.0.197:3000",
  "http://10.161.8.197:3000",
  "http://192.168.1.100:3000",
  "http://192.168.0.103:3000",
  "http://192.168.1.123:3000",
  "http://192.168.1.102:3000",
  "http://192.168.1.99:3000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // يسمح للطلبات اللي بدون Origin (مثل Postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) return callback(null, true);

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ضروري لبعض حالات preflight
app.options("*", cors());

// API Routes
app.use("/api/auth", authRoutes);
// app.use("/api/users", authenticateToken, userRoutes);
app.use("/api/tenants", authenticateToken, tenantsRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/units", unitRoutes);
app.use("/api/units", subUnitRoutes);
app.use("/api/payments", authenticateToken, paymentRoutes);

// DB Sync
connectAndSyncCentralDB();

module.exports = app;
