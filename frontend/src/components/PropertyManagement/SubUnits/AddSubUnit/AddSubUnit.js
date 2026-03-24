import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Box,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import { useUnits } from "../../../../Contexts/UnitsContext";

const AddSubUnit = ({ unitId }) => {
  const { state, dispatch, fetchSubUnits, addSubUnit } = useUnits();
  const [open, setOpen] = useState(false);
  const [subUnitData, setSubUnitData] = useState({
    subUnitNumber: "",
    floorNumber: "",
    officeNumber: "",
    unitUsage: "",
    size: "",
  });

  useEffect(() => {
    if (open) {
      const unit = state.units.find((u) => u.id === unitId);
      if (unit) {
        setSubUnitData((prev) => ({ ...prev, floorNumber: unit.floorNumber }));
      }
    }
  }, [open, unitId, state.units]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSubUnitData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClose = () => {
    setOpen(false);
    setSubUnitData({
      subUnitNumber: "",
      floorNumber: "",
      officeNumber: "",
      unitUsage: "",
      size: "",
    });
  };
  
  const handleSubmit = async () => {
    try {
      const respons = await addSubUnit(unitId, subUnitData);

      if (respons) {
        fetchSubUnits(unitId);
        handleClose();
      }
    } catch (error) {
      console.error("❌ Error adding sub-unit:", error);
    }
  };
  return (
    <Box sx={{ textAlign: "right", mb: 2 }}>
      <Button variant="contained" color="primary" onClick={() => setOpen(true)}>
        ➕ Add Sub-Unit
      </Button>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>Add Sub-Unit</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            label="Sub-Unit Number"
            name="subUnitNumber"
            value={subUnitData.subUnitNumber}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Floor Number"
            name="floorNumber"
            value={subUnitData.floorNumber}
            disabled
          />
          <TextField
            fullWidth
            margin="dense"
            label="Office Number"
            name="officeNumber"
            value={subUnitData.officeNumber}
            onChange={handleChange}
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Unit Usage</InputLabel>
            <Select
              name="unitUsage"
              value={subUnitData.unitUsage}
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
            value={subUnitData.size}
            onChange={handleChange}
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

export default AddSubUnit;
