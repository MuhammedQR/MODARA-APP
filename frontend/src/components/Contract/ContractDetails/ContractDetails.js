import React, { useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from "@mui/material";
import { useContract } from "../../../Contexts/ContractContext";

const ContractDetailsDialog = ({ open, onClose }) => {
  const { state } = useContract();
  const { selectedContract } = state;

  useEffect(() => {
    if (open && selectedContract) {
      console.log("📜 Contract details:", selectedContract);
    } else {
      console.log("🚨 No contract selected or dialog is closed.");
    }
  }, [open, selectedContract]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>📜 Contract Details</DialogTitle>
      <DialogContent>
        {selectedContract ? (
          <Box sx={{ padding: 2 }}>
            <Typography>
              <b>Floor:</b> {selectedContract.floor || "N/A"}
            </Typography>
            <Typography>
              <b>Office:</b> {selectedContract.office || "N/A"}
            </Typography>
            <Typography>
              <b>Unit:</b> {selectedContract.unit || "N/A"}
            </Typography>
            <Typography>
              <b>Mobile Number:</b> {selectedContract.mobileNumber || "N/A"}
            </Typography>
            <Typography>
              <b>Email:</b> {selectedContract.email || "N/A"}
            </Typography>
            <Typography>
              <b>Installments:</b> {selectedContract.installments || "N/A"}
            </Typography>
          </Box>
        ) : (
          <Typography>No contract details available.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContractDetailsDialog;
