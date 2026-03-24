const { connectToTenantDB } = require("../../services/dbService");

// ✅ جلب جميع الوحدات الفرعية داخل وحدة معينة
const getAllSubUnits = async (req, res) => {
  try {
    const { databaseName, unitId } = req.params;

    if (!databaseName || !unitId) {
      return res.status(400).json({
        error: "MISSING_PARAMETERS",
        message: "Database name and unit ID are required.",
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { SubUnit } = tenantDB;

    const subUnits = await SubUnit.findAll({
      where: { unitId },
      attributes: [
        "id",
        "subUnitNumber",
        "floorNumber",
        "officeNumber",
        "unitUsage",
        "size",
        "status",
      ],
    });

    // if (!subUnits.length) {
    //   return res.status(404).json({
    //     error: "NO_SUBUNITS_FOUND",
    //     message: "No sub-units found for the specified unit.",
    //   });
    // }

    res.status(200).json(subUnits);
  } catch (error) {
    console.error("❌ Error fetching sub-units:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "An error occurred while fetching sub-units.",
      details: error.message,
    });
  }
};


// ✅ إضافة وحدة فرعية جديدة
const createSubUnit = async (req, res) => {
  try {
    const { databaseName, unitId } = req.params;
    const { subUnitNumber, floorNumber, officeNumber, unitUsage, size } = req.body;

    // ✅ التحقق من إدخال جميع الحقول المطلوبة
    if (!subUnitNumber || !floorNumber || !officeNumber || !unitUsage || !size) {
      return res.status(400).json({ 
        error: "VALIDATION_ERROR",
        message: "All fields are required: Sub-Unit Number, Floor Number, Office Number, Unit Usage, Size."
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { SubUnit } = tenantDB;

    // ✅ التحقق مما إذا كانت الوحدة الفرعية مكررة
    const existingSubUnit = await SubUnit.findOne({ where: { unitId, subUnitNumber } });
    if (existingSubUnit) {
      return res.status(409).json({
        error: "DUPLICATE_SUBUNIT",
        message: `The sub-unit number "${subUnitNumber}" already exists in this unit.`
      });
    }

    const newSubUnit = await SubUnit.create({
      unitId,
      subUnitNumber,
      floorNumber,
      officeNumber,
      unitUsage,
      size,
      status: "Available",
    });

    res.status(201).json({
      message: "✅ Sub-Unit created successfully.",
      subUnit: newSubUnit
    });

  } catch (error) {
    console.error("❌ Error creating sub-unit:", error.message);
    res.status(500).json({ 
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while creating the sub-unit.",
      details: error.message
    });
  }
};


// ✅ تحديث بيانات وحدة فرعية وتحديث العقود المرتبطة بها
const updateSubUnit = async (req, res) => {
  try {
    const { databaseName, subUnitId } = req.params;
    const { subUnitNumber, floorNumber, officeNumber, unitUsage, size, status } = req.body;

    // ✅ التحقق من إدخال جميع الحقول المطلوبة
    if (!subUnitNumber || !floorNumber || !officeNumber || !unitUsage || !size) {
      return res.status(400).json({ 
        error: "VALIDATION_ERROR",
        message: "All fields are required: Sub-Unit Number, Floor Number, Office Number, Unit Usage, Size, and Status."
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { SubUnit, Contract } = tenantDB;

    // ✅ البحث عن الوحدة الفرعية
    const subUnit = await SubUnit.findOne({ where: { id: subUnitId } });
    if (!subUnit) {
      return res.status(404).json({ 
        error: "SUBUNIT_NOT_FOUND",
        message: `Sub-unit with ID ${subUnitId} not found.`
      });
    }

    // ✅ تحديث بيانات الوحدة الفرعية
    await subUnit.update({ subUnitNumber, floorNumber, officeNumber, unitUsage, size, status });

    // ✅ تحديث العقود المرتبطة بهذه الوحدة الفرعية
    const updatedSubUnitData = { subUnitNumber, floorNumber, officeNumber, unitUsage, size, status };

    const contracts = await Contract.findAll({ where: { subUnitId } });
    if (contracts.length > 0) {
      for (let contract of contracts) {
        await contract.update(updatedSubUnitData); // ✅ تحديث بيانات الوحدة الفرعية في العقود
      }
    }

    res.status(200).json({
      message: "✅ Sub-Unit and linked contracts updated successfully.",
      subUnit,
      updatedContracts: contracts.length
    });

  } catch (error) {
    console.error("❌ Error updating sub-unit and contracts:", error.message);
    res.status(500).json({ 
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while updating the sub-unit and linked contracts.",
      details: error.message
    });
  }
};


// ✅ حذف وحدة فرعية
const deleteSubUnit = async (req, res) => {
  try {
    const { databaseName, subUnitId } = req.params;

    if (!databaseName || !subUnitId) {
      return res.status(400).json({
        error: "MISSING_PARAMETERS",
        message: "Database name and Sub-Unit ID are required.",
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { SubUnit, Contract } = tenantDB;

    const subUnit = await SubUnit.findOne({ where: { id: subUnitId } });
    if (!subUnit) {
      return res.status(404).json({
        error: "SUBUNIT_NOT_FOUND",
        message: `Sub-unit with ID ${subUnitId} not found.`,
      });
    }

    // ✅ التحقق مما إذا كانت الوحدة الفرعية مرتبطة بعقد نشط
    const activeContracts = await Contract.findAll({ where: { subUnitId, status: "Active" } });
    if (activeContracts.length > 0) {
      return res.status(400).json({
        error: "SUBUNIT_HAS_ACTIVE_CONTRACTS",
        message: "The sub-unit cannot be deleted because it is currently leased under an active contract.",
      });
    }

    // ✅ تنفيذ الحذف
    await subUnit.destroy();

    res.status(200).json({ message: "✅ Sub-unit deleted successfully." });

  } catch (error) {
    console.error("❌ Error deleting sub-unit:", error.message);
    return res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while deleting the sub-unit.",
      details: error.message,
    });
  }
};



module.exports = { getAllSubUnits, createSubUnit, updateSubUnit, deleteSubUnit };
