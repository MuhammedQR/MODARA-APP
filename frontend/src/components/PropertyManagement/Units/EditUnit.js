import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
} from "@mui/material";
import { useUnits } from "../../../Contexts/UnitsContext";

const EditUnit = ({ open, onClose, unit }) => {
  const { updateUnit, fetchUnits } = useUnits();

  const [editData, setEditData] = useState({
    floorNumber: "",
    unitNumber: "",
    size: "",
  });

  useEffect(() => {
    if (unit) {
      setEditData({
        floorNumber: unit.floorNumber || "",
        unitNumber: unit.unitNumber || "",
        officeNumber: unit.officeNumber || "",
        size: unit.size || "",
      });
    }
  }, [unit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (unit && unit.id) {
      await updateUnit(unit.id, editData);
      fetchUnits();
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Unit</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          margin="dense"
          label="Floor Number"
          name="floorNumber"
          value={editData.floorNumber}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          margin="dense"
          label="Unit Number"
          name="unitNumber"
          value={editData.unitNumber}
          onChange={handleChange}
        />
          <TextField
            fullWidth
            margin="dense"
            label="Office Number"
            name="officeNumber"
            value={editData.officeNumber}
            onChange={handleChange}
          />
        <TextField
          fullWidth
          margin="dense"
          label="Size (m²)"
          name="size"
          value={editData.size}
          onChange={handleChange}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSubmit} color="primary">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditUnit;
