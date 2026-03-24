const express = require("express");
const router = express.Router();
const {
  getAllPayments,
  updatePayment,
  deletePayment,
} = require("../controllers/paymentController");

// ✅ جلب جميع المدفوعات لمستأجر معين
router.get("/:databaseName/payments", getAllPayments);

// ✅ تحديث بيانات دفعة معينة
router.put("/:databaseName/payments/:paymentId", updatePayment);

// ✅ حذف دفعة معينة
router.delete("/:databaseName/payments/:paymentId", deletePayment);

module.exports = router;
