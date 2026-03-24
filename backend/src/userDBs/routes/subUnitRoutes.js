const express = require("express");
const router = express.Router();
const subUnitController = require("../controllers/subUnitController");

// ✅ جلب جميع الوحدات الفرعية داخل وحدة رئيسية معينة
router.get("/:databaseName/units/:unitId/sub-units", subUnitController.getAllSubUnits);

// ✅ إنشاء وحدة فرعية جديدة
router.post("/:databaseName/units/:unitId/sub-units", subUnitController.createSubUnit);

// ✅ تحديث بيانات وحدة فرعية
router.put("/:databaseName/sub-units/:subUnitId", subUnitController.updateSubUnit);

// ✅ حذف وحدة فرعية
router.delete("/:databaseName/sub-units/:subUnitId", subUnitController.deleteSubUnit);

module.exports = router;
