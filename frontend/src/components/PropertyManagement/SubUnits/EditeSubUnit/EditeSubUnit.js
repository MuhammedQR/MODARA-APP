import React, { useEffect, useState } from "react";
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
} from "@mui/material";
import { useUnits } from "../../../../Contexts/UnitsContext";

const EditSubUnit = ({ open, onClose, subUnit, unitId }) => {
  const { state, updateSubUnit, fetchSubUnits } = useUnits();
  const [editData, setEditData] = useState({
    subUnitNumber: "",
    floorNumber: "",
    officeNumber: "",
    unitUsage: "",
    size: "",
  });

  useEffect(() => {
    if (subUnit) {
      setEditData({
        subUnitNumber: subUnit.subUnitNumber || "",
        floorNumber: subUnit.floorNumber || "",
        officeNumber: subUnit.officeNumber || "",
        unitUsage: subUnit.unitUsage || "",
        size: subUnit.size || "",
      });
    }
  }, [subUnit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      await updateSubUnit(subUnit.id, editData);
      await fetchSubUnits(unitId); // التأكد من استدعاء fetchSubUnits بعد التعديل
      onClose();
    } catch (error) {
      console.error("❌ Error updating sub-unit:", error);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Sub-Unit</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          margin="dense"
          label="Sub-Unit Number"
          name="subUnitNumber"
          value={editData.subUnitNumber}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          margin="dense"
          label="Floor Number"
          name="floorNumber"
          value={editData.floorNumber}
          disabled
        />
        <TextField
          fullWidth
          margin="dense"
          label="Office Number"
          name="officeNumber"
          value={editData.officeNumber}
          onChange={handleChange}
        />
        <FormControl fullWidth margin="dense">
          <InputLabel>Unit Usage</InputLabel>
          <Select
            name="unitUsage"
            value={editData.unitUsage}
            onChange={handleChange}
          >
            <MenuItem value="Commercial">Commercial</MenuItem>
            <MenuItem value="Office">Office</MenuItem>
            <MenuItem value="Retail">Retail</MenuItem>
            <MenuItem value="Storage">Storage</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </Select>
        </FormControl>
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

export default EditSubUnit;
