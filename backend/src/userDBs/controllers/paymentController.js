const { connectToTenantDB } = require("../../services/dbService");
const { Op } = require("sequelize");

// ✅ جلب جميع المدفوعات
const getAllPayments = async (req, res) => {
  try {
    const { databaseName } = req.params;
    const { searchTerm } = req.query;
    const tenantDB = await connectToTenantDB(databaseName);
    const { Payment } = tenantDB;

    const whereClause = searchTerm
      ? {
          [Op.or]: [
            { contractId: { [Op.like]: `%${searchTerm}%` } },
            { amount: { [Op.like]: `%${searchTerm}%` } },
            { paymentMethod: { [Op.like]: `%${searchTerm}%` } },
            { status: { [Op.like]: `%${searchTerm}%` } },
          ],
        }
      : {};

    const payments = await Payment.findAll({ where: whereClause });
    res.status(200).json(payments);
  } catch (error) {
    console.error("❌ Error fetching payments:", error.message);
    res.status(500).json({ message: "Error fetching payments", details: error.message });
  }
};


// ✅ إنشاء دفعة جديدة تلقائيًا عند إنشاء عقد
const createPaymentForContract = async (contract, tenantDB) => {
  const { Payment } = tenantDB;
  
  await Payment.create({
    contractId: contract.id,
    amount: contract.rentalAmount,
    paymentDate: contract.startDate,
    paymentMethod: "Pending", // يتم ضبطها كـ "غير مسدد"
    status: "Unpaid", // حالة الدفع غير مسدد
  });
};

// ✅ تحديث بيانات دفعة
const updatePayment = async (req, res) => {
  try {
    const { databaseName, paymentId } = req.params;
    const { amount, paymentDate, paymentMethod, status } = req.body;

    if (!amount || !paymentDate || !paymentMethod || !status) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "جميع الحقول مطلوبة للتحديث.",
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Payment } = tenantDB;

    const payment = await Payment.findByPk(paymentId);
    if (!payment) {
      return res.status(404).json({ error: "PAYMENT_NOT_FOUND", message: "الدفعة غير موجودة." });
    }

    await payment.update({ amount, paymentDate, paymentMethod, status });

    res.status(200).json({
      message: "تم تحديث بيانات الدفعة بنجاح.",
      payment,
    });
  } catch (error) {
    console.error("❌ Error updating payment:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء تحديث الدفعة.",
      details: error.message,
    });
  }
};

// ✅ حذف دفعة
const deletePayment = async (req, res) => {
  try {
    const { databaseName, paymentId } = req.params;
    const tenantDB = await connectToTenantDB(databaseName);
    const { Payment } = tenantDB;

    const payment = await Payment.findByPk(paymentId);
    if (!payment) {
      return res.status(404).json({ error: "PAYMENT_NOT_FOUND", message: "الدفعة غير موجودة." });
    }

    await payment.destroy();
    res.status(200).json({ message: "تم حذف الدفعة بنجاح." });
  } catch (error) {
    console.error("❌ Error deleting payment:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء حذف الدفعة.",
      details: error.message,
    });
  }
};

module.exports = {
  getAllPayments,
  createPaymentForContract,
  updatePayment,
  deletePayment,
};
