const { connectToTenantDB } = require("../../services/dbService"); // استدعاء الاتصال بقاعدة بيانات المؤجر

const getAllProperties = async (req, res) => {
  try {
    const tenantDB = await connectToTenantDB(req.params.databaseName);
    const { Property } = tenantDB;

    const properties = await Property.findAll({ attributes: ["id", "name", "address","prp"] });

    res.status(200).json(properties);
  } catch (error) {
    console.error("❌ Error fetching properties:", error.message);
    res.status(500).json({ message: "Error fetching properties" });
  }
};



// ✅ إضافة عقار جديد
const createProperty = async (req, res) => {
  try {
    const { databaseName } = req.params;
    const { name, address , prp } = req.body; // ❌ إزالة landlordId من المدخلات

    // ✅ التحقق من صحة المدخلات
    if (!name || !address || !prp) {
      return res.status(400).json({ 
        error: "VALIDATION_ERROR",
        message: "  جميع الحقول مطلوبة: الاسم والعنوان و معرف العقار." 
      });
    }

    // // ✅ التحقق من أن المستخدم مسجل دخول لجلب `landlordId`
    // if (!req.user || !req.user.id) {
    //   return res.status(401).json({
    //     error: "UNAUTHORIZED",
    //     message: "يجب تسجيل الدخول لإنشاء عقار."
    //   });
    // }
    // const landlordId = req.user.id; // ✅ جلب معرف المالك تلقائيًا من `JWT`
    // ✅ التحقق من الاتصال بقاعدة البيانات
    let dbConnection;
    try {
      dbConnection = await connectToTenantDB(databaseName);
    } catch (dbError) {
      console.error("❌ خطأ في الاتصال بقاعدة البيانات:", dbError.message);
      return res.status(500).json({
        error: "DATABASE_CONNECTION_ERROR",
        message: `فشل الاتصال بقاعدة بيانات المستأجر: ${databaseName}.`,
        details: dbError.message
      });
    }

    const { Property } = dbConnection;

    // ✅ التأكد من أن `Property` معرف
    if (!Property) {
      return res.status(500).json({
        error: "MODEL_NOT_FOUND",
        message: "تعذر العثور على نموذج `Property`. تأكد من أن الجداول قد تم إنشاؤها بشكل صحيح."
      });
    }

    // ✅ التأكد من عدم تكرار اسم العقار لنفس المالك
    const existingProperty = await Property.findOne({ where: { name } });
    if (existingProperty) {
      return res.status(409).json({ 
        error: "DUPLICATE_PROPERTY",
        message: `العقار "${name}" موجود بالفعل لنفس المالك.`
      });
    }

    // ✅ إنشاء العقار الجديد مع `landlordId` تلقائي
    const newProperty = await Property.create({ name, address , prp });

    res.status(201).json({
      message: "تم إنشاء العقار بنجاح.",
      property: newProperty
    });

  } catch (error) {
    console.error("❌ خطأ أثناء إنشاء العقار:", error.message);
    
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء إنشاء العقار.",
      details: error.message
    });
  }
};


// ✅ تحديث بيانات عقار
const updateProperty = async (req, res) => {
  try {
    const { databaseName, propertyId } = req.params;
    const { name, address } = req.body;

    // ✅ التحقق من صحة المدخلات
    if (!name || !address) {
      return res.status(400).json({ 
        error: "VALIDATION_ERROR",
        message: "يجب إدخال جميع الحقول المطلوبة: الاسم والعنوان."
      });
    }

    // ✅ التحقق من أن `propertyId` رقم صالح
    if (isNaN(propertyId)) {
      return res.status(400).json({
        error: "INVALID_PROPERTY_ID",
        message: "معرّف العقار غير صالح. يجب أن يكون رقمًا صحيحًا."
      });
    }

    // ✅ الاتصال بقاعدة بيانات المستأجر
    let dbConnection;
    try {
      dbConnection = await connectToTenantDB(databaseName);
    } catch (dbError) {
      console.error("❌ خطأ في الاتصال بقاعدة البيانات:", dbError.message);
      return res.status(500).json({
        error: "DATABASE_CONNECTION_ERROR",
        message: `فشل الاتصال بقاعدة بيانات المستأجر: ${databaseName}.`,
        details: dbError.message
      });
    }

    const { Property } = dbConnection;

    // ✅ التأكد من أن `Property` معرف
    if (!Property) {
      return res.status(500).json({
        error: "MODEL_NOT_FOUND",
        message: "تعذر العثور على نموذج `Property`. تأكد من أن الجداول قد تم إنشاؤها بشكل صحيح."
      });
    }

    // ✅ البحث عن العقار قبل التحديث
    const property = await Property.findOne({ where: { id: propertyId } });

    if (!property) {
      return res.status(404).json({ 
        error: "PROPERTY_NOT_FOUND",
        message: `العقار بالمعرف ${propertyId} غير موجود في قاعدة البيانات.`
      });
    }

    // ✅ تحديث العقار
    await property.update({ name, address });

    res.status(200).json({
      message: "تم تحديث العقار بنجاح.",
      property
    });

  } catch (error) {
    console.error("❌ خطأ أثناء تحديث العقار:", error.message);
    
    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء تحديث العقار.",
      details: error.message
    });
  }
};


// ✅ حذف عقار
const deleteProperty = async (req, res) => {
  try {
    const { databaseName, propertyId } = req.params;

    // ✅ التحقق من صحة `propertyId`
    if (isNaN(propertyId)) {
      return res.status(400).json({
        error: "INVALID_PROPERTY_ID",
        message: "معرّف العقار غير صالح. يجب أن يكون رقمًا صحيحًا."
      });
    }

    // ✅ الاتصال بقاعدة بيانات المستأجر
    let dbConnection;
    try {
      dbConnection = await connectToTenantDB(databaseName);
    } catch (dbError) {
      console.error("❌ خطأ في الاتصال بقاعدة البيانات:", dbError.message);
      return res.status(500).json({
        error: "DATABASE_CONNECTION_ERROR",
        message: `فشل الاتصال بقاعدة بيانات المستأجر: ${databaseName}.`,
        details: dbError.message
      });
    }

    const { Property, Floor, Unit, Office } = dbConnection;

    // ✅ التأكد من أن `Property` معرف
    if (!Property) {
      return res.status(500).json({
        error: "MODEL_NOT_FOUND",
        message: "تعذر العثور على نموذج `Property`. تأكد من أن الجداول قد تم إنشاؤها بشكل صحيح."
      });
    }

    // ✅ البحث عن العقار قبل الحذف
    const property = await Property.findOne({ where: { id: propertyId } });

    if (!property) {
      return res.status(404).json({
        error: "PROPERTY_NOT_FOUND",
        message: `العقار بالمعرف ${propertyId} غير موجود في قاعدة البيانات.`
      });
    }

    // ✅ التحقق مما إذا كان العقار يحتوي على طوابق أو وحدات أو مكاتب مرتبطة
    const floors = await Floor.findAll({ where: { propertyId } });
    if (floors.length > 0) {
      return res.status(400).json({
        error: "PROPERTY_HAS_FLOORS",
        message: "لا يمكن حذف العقار لأنه يحتوي على طوابق مرتبطة به. يرجى حذف الطوابق أولاً."
      });
    }

    // ✅ حذف العقار بعد التحقق من عدم وجود طوابق أو وحدات مرتبطة
    await property.destroy();

    res.status(200).json({
      message: "تم حذف العقار بنجاح."
    });

  } catch (error) {
    console.error("❌ خطأ أثناء حذف العقار:", error.message);

    res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message: "حدث خطأ غير متوقع أثناء حذف العقار.",
      details: error.message
    });
  }
};


module.exports = {
  getAllProperties,
  createProperty,
  updateProperty,
  deleteProperty,
};
