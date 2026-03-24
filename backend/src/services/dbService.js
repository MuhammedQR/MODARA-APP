/**
 * 🧠 dbService.js
 * يحتوي على أدوات إدارة قواعد البيانات المركزية وقواعد بيانات المستأجرين (Multi-Tenant)
 * - إنشاء قاعدة بيانات جديدة
 * - الاتصال بها
 * - تحميل النماذج وتهيئتها
 */
const { Sequelize } = require("sequelize");
require("dotenv").config(); // ✅ تحميل متغيرات البيئة
const initializeTenantModels = require("../userDBs/models/initModels");

// ✅ إنشاء اتصال بقاعدة البيانات المركزية
const connectToCentralDB = () => {
  return new Sequelize(
    process.env.DB_NAME, 
    process.env.DB_USER, 
    process.env.DB_PASSWORD, 
    {
      host: process.env.DB_HOST,
      dialect: "mysql",
      logging: false,
    }
  );
};

// ✅ إنشاء قاعدة بيانات المؤجر إذا لم تكن موجودة
const createDatabase = async (databaseName) => {
  const sequelize = new Sequelize("", process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false,
  });

  try {
    console.log(`🔄 Creating database: ${databaseName}`);
    await sequelize.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
    console.log(`✅ Database ${databaseName} created successfully.`);
  } catch (error) {
    console.error(`❌ Error creating database ${databaseName}:`, error.message);
    throw error;
  } finally {
    await sequelize.close();
  }
};

// ✅ الاتصال بقاعدة بيانات المؤجر
const connectToTenantDB = async (databaseName) => {
  try {
    const sequelize = new Sequelize(databaseName, process.env.DB_USER, process.env.DB_PASSWORD, {
      host: process.env.DB_HOST,
      dialect: "mysql",
      logging: false,
      timezone: "+04:00", // ✅ يضمن أن `Sequelize` يعرض البيانات بالتوقيت الصحيح (Asia/Dubai)
    });

    await sequelize.authenticate();
    console.log(`✅ Connected to tenant database: ${databaseName}`);

    // ✅ تحميل النماذج باستخدام `await`
    const models = await initializeTenantModels(sequelize);

    console.log("✅ Available models after initialization:", Object.keys(models));

    return { sequelize, ...models }; // ✅ إرجاع `sequelize` مع `models`
  } catch (error) {
    console.error(`❌ Database connection failed for ${databaseName}:`, error.message);
    throw new Error(`DATABASE_CONNECTION_ERROR: ${error.message}`);
  }
};

// ✅ الاتصال وإنشاء الجداول
const connectAndInitTenantDB = async (databaseName) => {
  try {
    const sequelize = new Sequelize(databaseName, process.env.DB_USER, process.env.DB_PASSWORD, {
      host: process.env.DB_HOST,
      dialect: "mysql",
      logging: false,
    });

    const models = await initializeTenantModels(sequelize);

    console.log("✅ Models initialized:", Object.keys(models)); // تحقق من تحميل النماذج

    await sequelize.sync({ alter: true }); // تأكد من إنشاء الجداول

    return { sequelize, models }; // ✅ تأكد من إرجاع `models`
  } catch (error) {
    console.error(`❌ Error initializing tenant database: ${error.message}`);
    throw error;
  }
};


// ✅ تصدير جميع الدوال
module.exports = { connectToCentralDB, connectToTenantDB, createDatabase, connectAndInitTenantDB };
