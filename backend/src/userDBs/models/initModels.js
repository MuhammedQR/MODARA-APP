const { DataTypes } = require("sequelize");

const initializeTenantModels = async (sequelize) => {
  try {
    console.log("🔄 Initializing tenant models...");

    const models = {};

    // جدول العقارات (PRP)
    models.Property = sequelize.define("Property", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      prp: { type: DataTypes.STRING, allowNull: false, unique: true }, // معرف العقار
      name: { type: DataTypes.STRING, allowNull: false },
      address: { type: DataTypes.TEXT, allowNull: false },
    });

    // جدول الوحدات الرئيسية (Unit)
    models.Unit = sequelize.define("Unit", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      propertyId: { type: DataTypes.INTEGER, allowNull: false },
      floorNumber: { type: DataTypes.INTEGER, allowNull: false }, // رقم الطابق
      officeNumber: { type: DataTypes.STRING, allowNull: false }, // رقم المكتب الجديد
      unitNumber: { type: DataTypes.STRING, allowNull: false }, // رقم الوحدة
      size: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      isBusinessCenter: { type: DataTypes.BOOLEAN, defaultValue: false }, // هل هي بزنس سنتر؟
      status: {
        type: DataTypes.ENUM("Available", "Occupied"),
        defaultValue: "Available",
      },
    });
    
    
    // جدول الوحدات الفرعية (SubUnit) للوحدات التي تعمل كنظام بزنس سنتر
    models.SubUnit = sequelize.define("SubUnit", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      unitId: { type: DataTypes.INTEGER, allowNull: false }, // الوحدة الرئيسية
      subUnitNumber: { type: DataTypes.STRING, allowNull: false }, // رقم المكتب الصغير
      floorNumber: { type: DataTypes.INTEGER, allowNull: false }, // رقم الطابق

      officeNumber: { type: DataTypes.STRING, allowNull: false }, // رقم المكتب الجديد
      unitUsage: { type: DataTypes.STRING, allowNull: false }, // استخدام الوحدة (مثلاً: مكتب، عيادة، متجر)
      size: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      status: {
        type: DataTypes.ENUM("Available", "Occupied"),
        defaultValue: "Available",
      },
    });
    

    models.Tenant = sequelize.define("Tenant", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      firstName: { type: DataTypes.STRING, allowNull: false },
      lastName: { type: DataTypes.STRING, allowNull: false },
      phoneNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      companyName: { type: DataTypes.STRING, allowNull: false },
    });

    models.Contract = sequelize.define("Contract", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      tenantId: { type: DataTypes.INTEGER, allowNull: false },
      unitId: { type: DataTypes.INTEGER, allowNull: true }, // عقد للوحدة الرئيسية
      subUnitId: { type: DataTypes.INTEGER, allowNull: true }, // عقد للوحدة الفرعية

      floor: { type: DataTypes.STRING, allowNull: false },
      office: { type: DataTypes.STRING, allowNull: false },
      unit: { type: DataTypes.STRING, allowNull: false },
      companyName: { type: DataTypes.STRING, allowNull: false },
      mobileNumber: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { isEmail: true },
      },

      startDate: { type: DataTypes.DATE, allowNull: false },
      contractDuration: { type: DataTypes.INTEGER, allowNull: false },
      endDate: { type: DataTypes.DATE, allowNull: false },

      area: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      sqmPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      rentalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },

      installments: { type: DataTypes.INTEGER, allowNull: false }, // عدد الدفعات

      paymentMethod: {
        type: DataTypes.ENUM("Cash", "Bank Transfer", "Cheque"),
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("Active", "Expired", "Cancelled"),
        defaultValue: "Active",
      },
    });

    models.Payment = sequelize.define("Payment", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      contractId: { type: DataTypes.INTEGER, allowNull: false },
      tenantId: { type: DataTypes.INTEGER, allowNull: false },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      paymentDate: { type: DataTypes.DATE, allowNull: false },
      paymentMethod: {
        type: DataTypes.ENUM("Cash", "Bank Transfer", "Cheque"),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("Unpaid", "Paid", "Overdue"),
        defaultValue: "Unpaid",
      },
    });

    // العلاقات بين الجداول
    models.Property.hasMany(models.Unit, {
      foreignKey: "propertyId",
      onDelete: "CASCADE",
    });
    models.Unit.belongsTo(models.Property, { foreignKey: "propertyId" });

    models.Unit.hasMany(models.SubUnit, {
      foreignKey: "unitId",
      onDelete: "CASCADE",
    });
    models.SubUnit.belongsTo(models.Unit, { foreignKey: "unitId" });

    models.Unit.hasMany(models.Contract, {
      foreignKey: "unitId",
      onDelete: "CASCADE",
    });
    models.Contract.belongsTo(models.Unit, { foreignKey: "unitId" });

    models.SubUnit.hasMany(models.Contract, {
      foreignKey: "subUnitId",
      onDelete: "CASCADE",
    });
    models.Contract.belongsTo(models.SubUnit, { foreignKey: "subUnitId" });

    models.Contract.hasMany(models.Payment, {
      foreignKey: "contractId",
      onDelete: "CASCADE",
    });
    models.Payment.belongsTo(models.Contract, { foreignKey: "contractId" });

    models.Tenant.hasMany(models.Contract, {
      foreignKey: "tenantId",
      onDelete: "CASCADE",
    });
    models.Contract.belongsTo(models.Tenant, { foreignKey: "tenantId" });

    models.Tenant.hasMany(models.Payment, {
      foreignKey: "tenantId",
      onDelete: "CASCADE",
    });
    models.Payment.belongsTo(models.Tenant, { foreignKey: "tenantId" });

    // تخزين النماذج داخل `sequelize.models`
    Object.keys(models).forEach((modelName) => {
      sequelize.models[modelName] = models[modelName];
    });
    // await sequelize.sync({ force: true }); 

    console.log("✅ All models have been initialized successfully!");
    return models;
  } catch (error) {
    console.error("❌ Error initializing tenant models:", error.message);
    throw error;
  }
};

module.exports = initializeTenantModels;
