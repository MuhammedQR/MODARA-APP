const { connectToTenantDB } = require("../../services/dbService");

// ✅ جلب جميع المستأجرين
const getAllTenants = async (req, res) => {
  try {
    const { databaseName } = req.params;
    const tenantDB = await connectToTenantDB(databaseName);
    const { Tenant } = tenantDB;

    const tenants = await Tenant.findAll({
      attributes: ["id", "firstName", "lastName", "phoneNumber", "email", "companyName"],
    });

    res.status(200).json(tenants);
  } catch (error) {
    console.error("❌ Error fetching tenants:", error.message);
    res.status(500).json({ message: "Error fetching tenants", details: error.message });
  }
};

// ✅ إنشاء مستأجر جديد
const createTenant = async (req, res) => {
  try {
    const { databaseName } = req.params;
    const { firstName, lastName, phoneNumber, email, companyName } = req.body;

    // ✅ التحقق من صحة المدخلات
    if (!firstName || !lastName || !phoneNumber || !email || !companyName) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "جميع الحقول مطلوبة: الاسم الأول، الاسم الأخير، رقم الهاتف، البريد الإلكتروني، واسم الشركة."
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Tenant } = tenantDB;

    // ✅ التأكد من عدم تكرار البريد الإلكتروني أو رقم الهاتف
    const existingTenant = await Tenant.findOne({ where: { email } });
    if (existingTenant) {
      return res.status(409).json({
        error: "DUPLICATE_TENANT",
        message: "البريد الإلكتروني مستخدم بالفعل من قبل مستأجر آخر."
      });
    }

    // ✅ إنشاء المستأجر الجديد
    const newTenant = await Tenant.create({ firstName, lastName, phoneNumber, email, companyName });

    res.status(201).json({
      message: "تم إنشاء المستأجر بنجاح.",
      tenant: newTenant
    });
  } catch (error) {
    console.error("❌ Error creating tenant:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء إنشاء المستأجر.",
      details: error.message
    });
  }
};

// ✅ تحديث بيانات مستأجر وتحديث العقود المرتبطة به
const updateTenant = async (req, res) => {
  try {
    const { databaseName, tenantId } = req.params;
    const { firstName, lastName, phoneNumber, email, companyName } = req.body;

    if (!firstName || !lastName || !phoneNumber || !email || !companyName) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "جميع الحقول مطلوبة للتحديث."
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Tenant, Contract } = tenantDB; // ✅ تأكد من أن `Contract` متاح

    // ✅ البحث عن المستأجر
    const tenant = await Tenant.findOne({ where: { id: tenantId } });
    if (!tenant) {
      return res.status(404).json({
        error: "TENANT_NOT_FOUND",
        message: "المستأجر غير موجود."
      });
    }

    // ✅ تحديث بيانات المستأجر
    await tenant.update({ firstName, lastName, phoneNumber, email, companyName });

    // ✅ تحديث العقود المرتبطة بالمستأجر
    const updatedTenantData = { firstName, lastName, phoneNumber, email, companyName };

    const contracts = await Contract.findAll({ where: { tenantId } });
    if (contracts.length > 0) {
      for (let contract of contracts) {
        await contract.update(updatedTenantData); // ✅ تحديث بيانات المستأجر في العقد
      }
    }

    res.status(200).json({
      message: "تم تحديث بيانات المستأجر والعقود المرتبطة به بنجاح.",
      tenant,
      updatedContracts: contracts.length
    });
  } catch (error) {
    console.error("❌ Error updating tenant and contracts:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء تحديث المستأجر والعقود.",
      details: error.message
    });
  }
};


const deleteTenant = async (req, res) => {
  try {
    const { databaseName, tenantId } = req.params;
    const tenantDB = await connectToTenantDB(databaseName);
    const { Tenant, Contract } = tenantDB;

    // ✅ التحقق مما إذا كان المستأجر موجودًا
    const tenant = await Tenant.findOne({ where: { id: tenantId } });
    if (!tenant) {
      return res.status(404).json({
        error: "TENANT_NOT_FOUND",
        message: "المستأجر غير موجود.",
      });
    }

    // ✅ التحقق مما إذا كان المستأجر مرتبطًا بعقد نشط
    const activeContract = await Contract.findOne({ 
      where: { tenantId, status: "Active" } 
    });

    if (activeContract) {
      return res.status(400).json({
        error: "TENANT_HAS_ACTIVE_CONTRACT",
        message: "لا يمكن حذف المستأجر لأنه مرتبط بعقد نشط.",
      });
    }

    // ✅ إذا لم يكن هناك عقد نشط، يتم حذف المستأجر
    await tenant.destroy();
    res.status(200).json({ message: "تم حذف المستأجر بنجاح." });

  } catch (error) {
    console.error("❌ Error deleting tenant:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء حذف المستأجر.",
      details: error.message,
    });
  }
};

const importTenants = async (req, res) => {
  try {
    const { databaseName } = req.params;
    const { tenants } = req.body;

    if (!Array.isArray(tenants) || tenants.length === 0) {
      return res.status(400).json({
        error: "INVALID_DATA",
        message: "Invalid or empty data provided for import.",
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Tenant } = tenantDB;

    const importedTenants = [];

    for (const tenantData of tenants) {
      const { firstName, lastName, phoneNumber, email, companyName } = tenantData;

      if (!firstName || !lastName || !phoneNumber || !email || !companyName) {
        return res.status(400).json({
          error: "MISSING_FIELDS",
          message: "All fields (First Name, Last Name, Phone Number, Email, Company Name) are required.",
        });
      }

      // ✅ التحقق مما إذا كان البريد الإلكتروني مستخدمًا بالفعل
      const existingTenant = await Tenant.findOne({ where: { email } });

      if (existingTenant) {
        return res.status(409).json({
          error: "DUPLICATE_TENANT",
          message: `The email "${email}" is already used by another tenant.`,
        });
      }

      // ✅ إضافة المستأجر إلى قاعدة البيانات
      const newTenant = await Tenant.create({
        firstName,
        lastName,
        phoneNumber,
        email,
        companyName,
      });

      importedTenants.push(newTenant);
    }

    res.status(200).json({
      message: "✅ Tenants imported successfully.",
      tenants: importedTenants,
    });
  } catch (error) {
    console.error("❌ Error importing tenants:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while importing tenants.",
      details: error.message,
    });
  }
};


module.exports = {
  getAllTenants,
  createTenant,
  updateTenant,
  deleteTenant,
  importTenants,
};
