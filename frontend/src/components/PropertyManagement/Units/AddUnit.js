import React, { useState } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Box,
} from "@mui/material";
import { useUnits } from "../../../Contexts/UnitsContext";

const AddUnit = () => {
  const { addUnit, fetchUnits } = useUnits();
  const [open, setOpen] = useState(false);
  const [unitData, setUnitData] = useState({
    floorNumber: "",
    unitNumber: "",
    officeNumber: "",
    size: "",
    isBusinessCenter: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUnitData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleBusinessCenter = () => {
    setUnitData((prev) => ({
      ...prev,
      isBusinessCenter: !prev.isBusinessCenter,
    }));
  };

  const handleSubmit = async () => {
    try {
      const success = await addUnit(unitData);
      if (success) {
        fetchUnits();
        handleClose();
      }
    } catch (error) {
      console.error("❌ Error adding unit:", error);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setUnitData({
      floorNumber: "",
      unitNumber: "",
      officeNumber: "",
      size: "",
      isBusinessCenter: false,
    });
  };

  return (
    <Box sx={{ textAlign: "right", mb: 2 }}>
      <Button variant="contained" color="primary" onClick={() => setOpen(true)}>
        ➕ Add New Unit
      </Button>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>Add New Unit</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            label="Floor Number"
            name="floorNumber"
            value={unitData.floorNumber}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Unit Number"
            name="unitNumber"
            value={unitData.unitNumber}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Office Number"
            name="officeNumber"
            value={unitData.officeNumber}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Size (m²)"
            name="size"
            value={unitData.size}
            onChange={handleChange}
          />
          <FormControlLabel
            control={
              <Switch
                checked={unitData.isBusinessCenter}
                onChange={handleToggleBusinessCenter}
              />
            }
            label="Is Business Center?"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} color="primary">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AddUnit;
