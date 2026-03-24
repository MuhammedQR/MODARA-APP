const express = require("express");
const router = express.Router();
const {
  getAllTenants,
  createTenant,
  updateTenant,
  deleteTenant,
  importTenants,
} = require("../controllers/tenantController");

// ✅ جلب جميع المستأجرين
router.get("/:databaseName/tenants", getAllTenants);

// ✅ إنشاء مستأجر جديد
router.post("/:databaseName/tenants", createTenant);

// ✅ تحديث بيانات مستأجر
router.put("/:databaseName/tenants/:tenantId", updateTenant);

// ✅ حذف مستأجر
router.delete("/:databaseName/tenants/:tenantId", deleteTenant);

router.post("/:databaseName/import", importTenants);


module.exports = router;
