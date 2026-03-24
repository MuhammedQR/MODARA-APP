import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import ConfirmationDialog from "../../ConfirmationDialog";
import { useTenants } from "../../../Contexts/TenantsContext";

const EditTenantDialog = () => {
  const { state, dispatch, updateTenant } = useTenants();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
    companyName: "",
  });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ✅ تحديث البيانات عند فتح النافذة
  useEffect(() => {
    if (state.selectedTenant) {
      setFormData(state.selectedTenant);
    }
  }, [state.selectedTenant]);

  // ✅ تحديث القيم المدخلة
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ فتح نافذة التأكيد قبل الحفظ
  const handleSave = () => {
    setConfirmOpen(true);
  };

  // ✅ تنفيذ الحفظ بعد التأكيد
  const handleConfirmSave = async () => {
    setConfirmOpen(false); // إغلاق نافذة التأكيد أولاً
    await handleSubmit(); // تنفيذ الحفظ
  };

  // ✅ تنفيذ الحفظ
  const handleSubmit = async () => {
    if (!formData.id) return;

    try {
      await updateTenant(formData.id, formData);
      setSuccessMessage("✅ Tenant updated successfully!");
      setSnackbarOpen(true);

      setTimeout(() => {
        dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false }); // إغلاق النافذة بعد الحفظ
      }, 1000);
    } catch (error) {
      console.error("❌ Error updating tenant:", error);
      setErrorMessage("🚨 Failed to update tenant.");
      setSnackbarOpen(true);
    }
  };

  return (
    <>
      {/* ✅ نافذة تعديل المستأجر */}
      <Dialog open={state.editDialogOpen} onClose={() => dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false })} fullWidth maxWidth="sm">
        <DialogTitle>✏️ Edit Tenant</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            label="First Name"
            name="firstName"
            value={formData.firstName || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Last Name"
            name="lastName"
            value={formData.lastName || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Phone Number"
            name="phoneNumber"
            value={formData.phoneNumber || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Email"
            name="email"
            value={formData.email || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Company Name"
            name="companyName"
            value={formData.companyName || ""}
            onChange={handleChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false })} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave} color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* ✅ نافذة التأكيد */}
      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSave}
        title="Confirm Changes"
        message="Are you sure you want to save these changes for"
        highlightText={`${formData.firstName} ${formData.lastName}`}
      />

      {/* ✅ Snackbar لعرض رسائل النجاح/الخطأ
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={() => setSnackbarOpen(false)}
      >
        {errorMessage ? (
          <Alert onClose={() => setSnackbarOpen(false)} severity="error" variant="filled">
            {errorMessage}
          </Alert>
        ) : successMessage ? (
          <Alert onClose={() => setSnackbarOpen(false)} severity="success" variant="filled">
            {successMessage}
          </Alert>
        ) : null}
      </Snackbar> */}
    </>
  );
};

export default EditTenantDialog;
