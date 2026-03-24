const express = require("express");
const router = express.Router();
const unitController = require("../controllers/unitController");

// ✅ جلب جميع الوحدات في عقار معين
router.get("/:databaseName/properties/:propertyId/units", unitController.getAllUnits);

// ✅ إنشاء وحدة جديدة في عقار معين
router.post("/:databaseName/properties/:propertyId/units", unitController.createUnit);

// ✅ تحديث بيانات وحدة معينة
router.put("/:databaseName/properties/:propertyId/units/:unitId", unitController.updateUnit);

// ✅ حذف وحدة معينة
router.delete("/:databaseName/properties/:propertyId/units/:unitId", unitController.deleteUnit);

router.post("/:databaseName/properties/:propertyId/import", unitController.importUnits);


module.exports = router;
