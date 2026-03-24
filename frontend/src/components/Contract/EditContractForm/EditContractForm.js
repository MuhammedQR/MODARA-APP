import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
} from "@mui/material";
import api from "../../../apiService";
import { useProperty } from "../../../Contexts/PropertyContext";
import ConfirmationDialog from "../../ConfirmationDialog";

const EditContract = ({ open, onClose, contract, fetchContracts }) => {
  const { userData, selectedProperty } = useProperty();
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false); // ✅ إضافة حالة نافذة التأكيد
  const [contractData, setContractData] = useState(contract || {});

  useEffect(() => {
    if (contract && open) {
      setContractData({ ...contract });

      // ✅ تحويل التواريخ إلى "yyyy-MM-dd"
      const formattedContract = {
        ...contract,
        startDate: contract.startDate ? contract.startDate.split("T")[0] : "",
        endDate: contract.endDate ? contract.endDate.split("T")[0] : "",
      };
      setContractData(formattedContract);
    }
  }, [contract, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setContractData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ فتح نافذة التأكيد قبل الحفظ
  const handleSave = () => {
    setConfirmOpen(true);
  };

  // ✅ حفظ التغييرات بعد تأكيد المستخدم
  const handleConfirmSave = async () => {
    setConfirmOpen(false); // ✅ إغلاق نافذة التأكيد أولاً
    await handleSubmit(); // ✅ تنفيذ الحفظ
  };

  const handleSubmit = async () => {
    try {
      await api.put(
        `contracts/${userData.databaseName}/contracts/${contractData.id}`,
        contractData
      );
      fetchContracts();
      setSuccessMessage("✅ Contract updated successfully!");
      setSnackbarOpen(true);
      setTimeout(() => {
        onClose();
        setSnackbarOpen(false);
      }, 1000);
    } catch (error) {
      console.error("❌ Error updating contract:", error);
      setErrorMessage(
        error.response?.data?.message || "Failed to update contract."
      );
      setSnackbarOpen(true);
    }
  };

  return (
    <>
      {/* ✅ نافذة تعديل العقد */}
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>✏️ Edit Contract</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            label="Company Name"
            name="companyName"
            value={contractData.companyName || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Mobile Number"
            name="mobileNumber"
            value={contractData.mobileNumber || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Email"
            name="email"
            value={contractData.email || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            type="date"
            label="Start Date"
            name="startDate"
            InputLabelProps={{ shrink: true }}
            value={contractData.startDate || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Contract Duration (Months)"
            name="contractDuration"
            type="number"
            value={contractData.contractDuration || ""}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            type="date"
            label="End Date"
            name="endDate"
            InputLabelProps={{ shrink: true }}
            value={contractData.endDate || ""}
            onChange={handleChange}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Payment Method</InputLabel>
            <Select
              name="paymentMethod"
              value={contractData.paymentMethod || ""}
              onChange={handleChange}
            >
              <MenuItem value="Cash">Cash</MenuItem>
              <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
              <MenuItem value="Credit Card">Credit Card</MenuItem>
              <MenuItem value="Installments">Installments</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave} color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* نافذة التأكيد */}
      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)} // إغلاق النافذة عند الإلغاء
        onConfirm={handleConfirmSave} // تأكيد الحفظ
        title="Confirm Changes"
        message="Are you sure you want to save these changes for"
        highlightText={contractData?.companyName || "this contract"} // إبراز اسم الشركة إذا كان متاحًا
      />

      {/* ✅ Snackbar لعرض رسائل النجاح/الخطأ */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={() => setSnackbarOpen(false)}
      >
        {errorMessage ? (
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity="error"
            variant="filled"
          >
            {errorMessage}
          </Alert>
        ) : successMessage ? (
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity="success"
            variant="filled"
          >
            {successMessage}
          </Alert>
        ) : null}
      </Snackbar>
    </>
  );
};

export default EditContract;
