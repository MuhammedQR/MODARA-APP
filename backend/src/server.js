require("dotenv").config();
const app = require("./app");
const { testDatabaseConnection } = require("./config/database");

const PORT = process.env.PORT || 3001;

app.listen(PORT, "0.0.0.0", async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await testDatabaseConnection();
});
