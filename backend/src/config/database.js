const { connectToCentralDB } = require("../services/dbService");
const User = require("../models/user.model");

const testDatabaseConnection = async () => {
  try {
    const sequelize = connectToCentralDB();
    await sequelize.authenticate();
    console.log("✅ Database connected successfully.");
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
};

const connectAndSyncCentralDB = async () => {
  try {
    await User.sync({ alter: true });
    console.log("✅ User table synced successfully.");
  } catch (error) {
    console.error("❌ Error syncing User table:", error.message);
  }
};

module.exports = { testDatabaseConnection, connectAndSyncCentralDB };
