const { connectToTenantDB } = require("../../services/dbService");
const { Op } = require("sequelize"); // ✅ تأكد من استيراد Op لاستخدام عمليات الاستعلام المتقدمة

// ✅ جلب جميع العقود أو عقد معين
const getContracts = async (req, res) => {
  try {
    const { databaseName, contractId } = req.params;
    const tenantDB = await connectToTenantDB(databaseName);
    const { Contract, Tenant, Unit, SubUnit } = tenantDB;

    let contracts;
    if (contractId) {
      contracts = await Contract.findByPk(contractId, {
        include: [
          { model: Tenant, attributes: ["firstName", "lastName", "companyName", "phoneNumber", "email"] },
          { model: Unit, attributes: ["unitNumber", "floorNumber", "size"] },
          { model: SubUnit, attributes: ["subUnitNumber", "officeNumber", "unitUsage", "size"] },
        ],
      });

      if (!contracts) {
        return res.status(404).json({ message: "Contract not found." });
      }
    } else {
      contracts = await Contract.findAll({
        attributes: [
          "id",
          "tenantId",
          "unitId",
          "subUnitId",
          "floor",
          "office",
          "unit",
          "companyName",
          "mobileNumber",
          "email",
          "startDate",
          "contractDuration",
          "endDate",
          "area",
          "sqmPrice",
          "rentalAmount",
          "installments",
          "paymentMethod",
          "status",
        ],
        include: [
          { model: Tenant, attributes: ["firstName", "lastName", "companyName", "phoneNumber", "email"] },
          { model: Unit, attributes: ["unitNumber", "floorNumber", "size"] },
          { model: SubUnit, attributes: ["subUnitNumber", "officeNumber", "unitUsage", "size"] },
        ],
      });
    }

    res.status(200).json(contracts);
  } catch (error) {
    console.error("❌ Error fetching contracts:", error.message);
    res.status(500).json({ message: "Failed to fetch contracts." });
  }
};

// ✅ إضافة عقد جديد
const createContract = async (req, res) => {
  try {
    const { databaseName } = req.params;
    const {
      tenantId,
      unitId,
      subUnitId,
      floor,
      office,
      unit,
      companyName,
      mobileNumber,
      email,
      startDate,
      contractDuration,
      endDate,
      area,
      sqmPrice,
      rentalAmount,
      installments,
      paymentMethod,
      status,
    } = req.body;

    if (!tenantId || !startDate || !contractDuration || !endDate || !rentalAmount || !paymentMethod) {
      return res.status(400).json({ message: "All required fields must be provided." });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Contract, Tenant, Unit, SubUnit } = tenantDB;

    // ✅ التحقق مما إذا كان `companyName` مستخدمًا في عقد آخر
    const existingCompanyContract = await Contract.findOne({
      where: { companyName },
    });

    if (existingCompanyContract) {
      return res.status(409).json({ message: `A contract with company name "${companyName}" already exists.` });
    }

    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      return res.status(404).json({ message: "Tenant not found." });
    }

    let unitInstance = null;
    let subUnitInstance = null;

    if (unitId) {
      unitInstance = await Unit.findByPk(unitId);
      if (!unitInstance) {
        return res.status(404).json({ message: "Unit not found." });
      }

      // ✅ التحقق من عدم وجود عقد نشط لنفس الوحدة
      const existingContract = await Contract.findOne({ where: { unitId, status: "Active" } });
      if (existingContract) {
        return res.status(409).json({ message: "This unit is already rented under an active contract." });
      }
    }

    if (subUnitId) {
      subUnitInstance = await SubUnit.findByPk(subUnitId);
      if (!subUnitInstance) {
        return res.status(404).json({ message: "SubUnit not found." });
      }

      // ✅ التحقق من عدم وجود عقد نشط لنفس الوحدة الفرعية
      const existingSubContract = await Contract.findOne({ where: { subUnitId, status: "Active" } });
      if (existingSubContract) {
        return res.status(409).json({ message: "This sub-unit is already rented under an active contract." });
      }
    }

    const newContract = await Contract.create({
      tenantId,
      unitId: unitInstance ? unitId : null,
      subUnitId: subUnitInstance ? subUnitId : null,
      floor,
      office,
      unit,
      companyName,
      mobileNumber,
      email,
      startDate,
      contractDuration,
      endDate,
      area,
      sqmPrice,
      rentalAmount,
      installments,
      paymentMethod,
      status: status || "Active",
    });

    res.status(201).json(newContract);
  } catch (error) {
    console.error("❌ Error creating contract:", error.message);
    res.status(500).json({ message: "Failed to create contract." });
  }
};


const updateContract = async (req, res) => {
  try {
    const { databaseName, contractId } = req.params;
    const {
      tenantId,
      unitId,
      subUnitId,
      floor,
      office,
      unit,
      companyName,
      mobileNumber,
      email,
      startDate,
      contractDuration,
      endDate,
      area,
      sqmPrice,
      rentalAmount,
      installments,
      paymentMethod,
      status,
    } = req.body;

    const tenantDB = await connectToTenantDB(databaseName);
    const { Contract, Tenant, Unit, SubUnit } = tenantDB;

    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({ message: "Contract not found." });
    }

    // ✅ التحقق مما إذا كان `companyName` مستخدمًا في عقد آخر (باستثناء العقد الحالي)
    const existingCompanyContract = await Contract.findOne({
      where: {
        companyName,
        id: { [Op.ne]: contractId }, // ✅ استثناء العقد الحالي
      },
    });

    if (existingCompanyContract) {
      return res.status(409).json({ message: `A contract with company name "${companyName}" already exists.` });
    }

    if (tenantId) {
      const tenant = await Tenant.findByPk(tenantId);
      if (!tenant) {
        return res.status(404).json({ message: "Tenant not found." });
      }
    }

    if (unitId) {
      const unit = await Unit.findByPk(unitId);
      if (!unit) {
        return res.status(404).json({ message: "Unit not found." });
      }
    }

    if (subUnitId) {
      const subUnit = await SubUnit.findByPk(subUnitId);
      if (!subUnit) {
        return res.status(404).json({ message: "SubUnit not found." });
      }
    }

    // ✅ التحقق مما إذا كانت الوحدة مشغولة ولكن استثناء العقد الحالي
    const existingContract = await Contract.findOne({
      where: {
        unitId,
        status: "Active",
        id: { [Op.ne]: contractId }, // ✅ استثناء العقد الحالي من البحث
      },
    });

    if (existingContract) {
      return res.status(409).json({ message: "This unit is already rented under an active contract." });
    }

    // ✅ تحديث بيانات العقد
    await contract.update({
      tenantId,
      unitId,
      subUnitId,
      floor,
      office,
      unit,
      companyName,
      mobileNumber,
      email,
      startDate,
      contractDuration,
      endDate,
      area,
      sqmPrice,
      rentalAmount,
      installments,
      paymentMethod,
      status,
    });

    res.status(200).json({ message: "Contract updated successfully.", contract });
  } catch (error) {
    console.error("❌ Error updating contract:", error.message);
    res.status(500).json({ message: "Failed to update contract." });
  }
};



// ✅ حذف عقد معين
const deleteContract = async (req, res) => {
  try {
    const { databaseName, contractId } = req.params;
    const tenantDB = await connectToTenantDB(databaseName);
    const { Contract } = tenantDB;

    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({ message: "Contract not found." });
    }

    await contract.destroy();
    res.status(200).json({ message: "Contract deleted successfully." });
  } catch (error) {
    console.error("❌ Error deleting contract:", error.message);
    res.status(500).json({ message: "Failed to delete contract." });
  }
};

module.exports = { getContracts, createContract, updateContract, deleteContract };
