import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from "@mui/material";

const ConfirmationDialog = ({ open, onClose, onConfirm, title, message, highlightText }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: "bold", textAlign: "left", fontSize: "1.3rem" }}>
        {title}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ textAlign: "center" }}>
          {message}
          <Typography component="span" sx={{ fontWeight: "bold", color: "#1E88E5" }}>
           "{highlightText}"
          </Typography>
        </Typography> 
      </DialogContent>
      <DialogActions sx={{ justifyContent: "right", pb: 2 }}>
        <Button onClick={onClose} sx={{ color: "#1E88E5", fontWeight: "bold" }}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          sx={{ backgroundColor: "#1E88E5", "&:hover": { backgroundColor: "#1565C0" } }}
        >
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
