const { connectToTenantDB } = require("../../services/dbService");

// ✅ Fetch all units in a property
const getAllUnits = async (req, res) => {
  try {
    const { databaseName, propertyId } = req.params;
    
    if (!databaseName || !propertyId) {
      return res.status(400).json({ 
        error: "MISSING_PARAMETERS",
        message: "Database name and property ID are required."
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Unit } = tenantDB;

    const units = await Unit.findAll({ 
      where: { propertyId },
      attributes: ["id", "floorNumber", "officeNumber", "unitNumber", "size", "isBusinessCenter", "status"]
    });

    if (!units.length) {
      return res.status(404).json({ 
        error: "NO_UNITS_FOUND",
        message: "No units found for the specified property."
      });
    }

    res.status(200).json(units);
  } catch (error) {
    console.error("❌ Error fetching units:", error.message);
    res.status(500).json({ 
      error: "INTERNAL_SERVER_ERROR",
      message: "An error occurred while fetching units.",
      details: error.message
    });
  }
};


// ✅ Create a new unit
const createUnit = async (req, res) => {
  try {
    const { databaseName, propertyId } = req.params;
    const { floorNumber, officeNumber, unitNumber, size, isBusinessCenter } = req.body;

    if (!floorNumber || !officeNumber || !unitNumber || !size) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "All fields are required: Floor Number, Office Number, Unit Number, Size.",
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Unit, SubUnit } = tenantDB;

    // ✅ التحقق مما إذا كان رقم الوحدة مستخدمًا بالفعل في الوحدات الرئيسية أو الفرعية
    const existingUnit = await Unit.findOne({ where: { propertyId, unitNumber } });
    const existingSubUnit = await SubUnit.findOne({ where: { subUnitNumber: unitNumber } });

    if (existingUnit || existingSubUnit) {
      return res.status(409).json({
        error: "DUPLICATE_UNIT_NUMBER",
        message: `The unit number "${unitNumber}" is already in use.`,
      });
    }

    const newUnit = await Unit.create({
      propertyId,
      floorNumber,
      officeNumber,
      unitNumber,
      size,
      isBusinessCenter: isBusinessCenter || false,
      status: "Available",
    });

    res.status(201).json({
      message: "✅ Unit created successfully.",
      unit: newUnit,
    });
  } catch (error) {
    console.error("❌ Error creating unit:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while creating the unit.",
      details: error.message,
    });
  }
};



// ✅ Update unit details and linked contracts
const updateUnit = async (req, res) => {
  try {
    const { databaseName, propertyId, unitId } = req.params;
    const { floorNumber, officeNumber, unitNumber, size, status } = req.body;

    // ✅ التحقق من البيانات المدخلة
    if (!floorNumber || !officeNumber || !unitNumber || !size) {
      return res.status(400).json({ 
        error: "VALIDATION_ERROR",
        message: "All fields are required: Floor Number, Office Number, Unit Number, Size, Status."
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Unit, Contract } = tenantDB;

    // ✅ البحث عن الوحدة
    const unit = await Unit.findOne({ where: { id: unitId, propertyId } });
    if (!unit) {
      return res.status(404).json({ 
        error: "UNIT_NOT_FOUND",
        message: `Unit with ID ${unitId} not found in property ${propertyId}.`
      });
    }

    // ✅ تحديث بيانات الوحدة
    await unit.update({ floorNumber, officeNumber, unitNumber, size, status });

    // ✅ تحديث العقود المرتبطة بهذه الوحدة
    const updatedUnitData = { floorNumber, officeNumber, unitNumber, size, status };

    const contracts = await Contract.findAll({ where: { unitId } });
    if (contracts.length > 0) {
      for (let contract of contracts) {
        await contract.update(updatedUnitData);
      }
    }

    res.status(200).json({
      message: "✅ Unit and linked contracts updated successfully.",
      unit,
      updatedContracts: contracts.length
    });

  } catch (error) {
    console.error("❌ Error updating unit and contracts:", error.message);
    res.status(500).json({ 
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while updating the unit and contracts.",
      details: error.message
    });
  }
};


// ✅ Delete a unit
const deleteUnit = async (req, res) => {
  try {
    const { databaseName, propertyId, unitId } = req.params;

    const tenantDB = await connectToTenantDB(databaseName);
    const { Unit, SubUnit, Contract } = tenantDB;

    const unit = await Unit.findOne({ where: { id: unitId, propertyId } });
    if (!unit) {
      return res.status(404).json({
        error: "UNIT_NOT_FOUND",
        message: `Unit with ID ${unitId} not found in property ${propertyId}.`
      });
    }

    // ✅ Check for active contracts
    const activeContracts = await Contract.findAll({ 
      where: { unitId, status: "Active" } 
    });

    if (activeContracts.length > 0) {
      return res.status(400).json({
        error: "UNIT_HAS_ACTIVE_CONTRACTS",
        message: "The unit cannot be deleted because it is currently leased under an active contract."
      });
    }

    // ✅ Check for linked subunits
    const subUnits = await SubUnit.findAll({ where: { unitId } });
    if (subUnits.length > 0) {
      return res.status(400).json({
        error: "UNIT_HAS_SUBUNITS",
        message: "The unit cannot be deleted because it has linked subunits. Please delete them first."
      });
    }

    await unit.destroy();

    res.status(200).json({ message: "✅ Unit deleted successfully." });

  } catch (error) {
    console.error("❌ Error deleting unit:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while deleting the unit.",
      details: error.message
    });
  }
};


const importUnits = async (req, res) => {
  try {
    const { databaseName, propertyId } = req.params;
    const { units } = req.body;

    if (!Array.isArray(units) || units.length === 0) {
      return res.status(400).json({
        error: "INVALID_DATA",
        message: "Invalid or empty data provided for import.",
      });
    }

    const tenantDB = await connectToTenantDB(databaseName);
    const { Unit, SubUnit } = tenantDB;

    const importedUnits = [];

    for (const unitData of units) {
      const { unitNumber, floorNumber, officeNumber, size, isBusinessCenter } = unitData;

      if (!unitNumber || !floorNumber || !officeNumber || !size) {
        return res.status(400).json({
          error: "MISSING_FIELDS",
          message: "All fields (Unit Number, Floor Number, Office Number, Size) are required.",
        });
      }

      // ✅ التحقق من التكرار عبر الوحدات الرئيسية والفرعية
      const existingUnit = await Unit.findOne({ where: { propertyId, unitNumber } });
      const existingSubUnit = await SubUnit.findOne({ where: { subUnitNumber: unitNumber } });

      if (existingUnit || existingSubUnit) {
        return res.status(409).json({
          error: "DUPLICATE_UNIT_NUMBER",
          message: `The unit number "${unitNumber}" already exists.`,
        });
      }

      // ✅ إضافة الوحدة إلى قاعدة البيانات
      const newUnit = await Unit.create({
        propertyId,
        unitNumber,
        floorNumber,
        officeNumber,
        size,
        isBusinessCenter: isBusinessCenter || false,
        status: "Available",
      });

      importedUnits.push(newUnit);
    }

    res.status(200).json({
      message: "✅ Units imported successfully.",
      units: importedUnits,
    });
  } catch (error) {
    console.error("❌ Error importing units:", error.message);
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred while importing units.",
      details: error.message,
    });
  }
};


module.exports = {
  getAllUnits,
  createUnit,
  updateUnit,
  deleteUnit,
  importUnits,
};
