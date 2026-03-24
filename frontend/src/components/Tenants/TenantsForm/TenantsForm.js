import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useTenants } from "../../../Contexts/TenantsContext";

const AddTenant = ({ onClose }) => {
  const { state, addTenant, dispatch } = useTenants(); // ✅ استخدام TenantsContext
  const { loading, errorMessage } = state; // ✅ إدارة الحالة المركزية
  // const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
    companyName: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    console.log("📤 Sending Tenant Data:", formData);

    const requiredFields = [
      "firstName",
      "lastName",
      "phoneNumber",
      "email",
      "companyName",
    ];

    // ✅ التحقق من جميع الحقول المطلوبة
    for (let field of requiredFields) {
      if (!formData[field].trim()) {
        dispatch({
          type: "SET_ERROR",
          payload: `🚨 Field "${field}" is required!`,
        });
        return; // ❌ إيقاف التنفيذ عند وجود خطأ
      }
    }

    try {
      const isSuccess = await addTenant(formData); // ✅ اختبار نجاح العملية

      if (isSuccess) {
        setFormData({
          firstName: "",
          lastName: "",
          phoneNumber: "",
          email: "",
          companyName: "",
        });
      }
    } catch (error) {
      console.error(
        "❌ Error adding tenant:",
        error.response?.data || error.message
      );

      dispatch({
        type: "SET_ERROR",
        payload: error.response?.data?.message || "🚨 Failed to add tenant.",
      });

      // ❌ لا يتم إفراغ الحقول عند وجود خطأ
    }
  };

  return (
    <Box>
      <Dialog
        open={state.addDialogOpen}
        onClose={() => dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })}
        fullWidth
      >
        <DialogTitle>Add New Tenant</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Phone Number"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Company Name"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
          />

          {errorMessage && (
            <p style={{ color: "red", fontWeight: "bold" }}>{errorMessage}</p>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() =>
              dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })
            }
            color="secondary"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} color="primary">
            {loading ? "Adding..." : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AddTenant;
