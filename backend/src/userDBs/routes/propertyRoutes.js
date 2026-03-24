const express = require("express");
const router = express.Router();
const { getAllProperties, createProperty, updateProperty, deleteProperty } = require("../controllers/propertyController");

// ✅ جلب جميع العقارات
router.get("/:databaseName/properties", getAllProperties);

// ✅ إنشاء عقار جديد
router.post("/:databaseName/properties", createProperty);

// ✅ تحديث عقار
router.put("/:databaseName/properties/:propertyId", updateProperty);

// ✅ حذف عقار
router.delete("/:databaseName/properties/:propertyId", deleteProperty);

module.exports = router;    
