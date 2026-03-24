import React, { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import api from "../../apiService";
import { useProperty } from "../../Contexts/PropertyContext"; // ✅ استيراد السياق

const AddProperty = ({ open, onClose }) => {
  const { properties, setProperties, setSelectedProperty, userData, addProperty } = useProperty(); // ✅ جلب القيم من `PropertyContext`
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [prp, setPrp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // ✅ دالة إضافة العقار إلى قاعدة البيانات
  const handleAddProperty = async () => {
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const trimmedPrp = prp.trim();

    if (!trimmedName || !trimmedAddress || !trimmedPrp) {
      setError("All fields are required: Name and Address.");
      return;
    }

    if (!userData?.databaseName) {
      setError("Database error occurred.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const apiUrl = `properties/${userData.databaseName}/properties`;
      const response = await api.post(apiUrl, {
        name: trimmedName,
        address: trimmedAddress,
        prp: trimmedPrp,
      });

      if (!response || !response.data || !response.data.property) {
        throw new Error("Invalid server response. The response is empty.");
      }

      const newProperty = response.data.property;

      // ✅ تحديث قائمة العقارات عند إضافة عقار جديد
      if (addProperty) {
        await addProperty(newProperty);
      } else {
        setProperties([...properties, newProperty]);
      }

      // ✅ تعيين العقار الجديد كـ `selectedProperty` إذا لم يكن هناك عقارات مسبقًا
      if (properties.length === 0) {
        setSelectedProperty(newProperty);
        localStorage.setItem("selectedProperty", JSON.stringify(newProperty));
      }

      setSuccess(true);

      // ✅ إعادة ضبط المدخلات بعد الإضافة
      setName("");
      setAddress("");
      setPrp("");

      // ✅ إغلاق النافذة المنبثقة بعد نجاح الإضافة
      setTimeout(() => {
        onClose();
      }, 700);

    } catch (error) {
      console.error("❌ Error adding property:", error);
      setError("Failed to add the property. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Add New Property</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Property Name"
            fullWidth
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null); // ✅ إعادة ضبط الخطأ عند تعديل الإدخال
            }}
            error={!!error}
            helperText={error}
          />
          <TextField
            margin="dense"
            label="Address"
            fullWidth
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setError(null); // ✅ إعادة ضبط الخطأ عند تعديل الإدخال
            }}
            error={!!error}
            helperText={error}
          />
          <TextField
            margin="dense"
            label="PRP No"
            fullWidth
            value={prp}
            onChange={(e) => {
              setPrp(e.target.value);
              setError(null); // ✅ إعادة ضبط الخطأ عند تعديل الإدخال
            }}
            error={!!error}
            helperText={error}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="secondary">Cancel</Button>
          <Button onClick={handleAddProperty} color="primary" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={success} autoHideDuration={3000} onClose={() => setSuccess(false)}>
        <Alert severity="success" onClose={() => setSuccess(false)}>
          Property added successfully!
        </Alert>
      </Snackbar>
    </>
  );
};

export default AddProperty;
