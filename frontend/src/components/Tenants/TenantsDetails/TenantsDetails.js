import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from "@mui/material";
import { useTenants } from "../../../Contexts/TenantsContext"; // ✅ استيراد السياق

const ViewTenantDialog = () => {
  const { state, dispatch } = useTenants(); // ✅ جلب الحالة والدالة

  const { detailsOpen, selectedTenant } = state; // ✅ استخراج القيم من الحالة

  if (!selectedTenant) return null; // ✅ منع الخطأ في حالة عدم توفر بيانات المستأجر

  return (
    <Dialog
      open={detailsOpen}
      onClose={() => dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: false })}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>👤 Tenant Details</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <Typography>
            <strong>ID:</strong> {selectedTenant.id || "N/A"}
          </Typography>
          <Typography>
            <strong>Name:</strong> {selectedTenant.firstName} {selectedTenant.lastName}
          </Typography>
          <Typography>
            <strong>Phone:</strong> {selectedTenant.phoneNumber || "N/A"}
          </Typography>
          <Typography>
            <strong>Email:</strong> {selectedTenant.email || "N/A"}
          </Typography>
          <Typography>
            <strong>Company:</strong> {selectedTenant.companyName || "N/A"}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: false })}
          color="primary"
          variant="contained"
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ViewTenantDialog;
