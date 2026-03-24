import React, { useState } from "react";
import { Button, Snackbar, Alert, Box } from "@mui/material";
import * as XLSX from "xlsx";
import { useUnits } from "../Contexts/UnitsContext";

const ImportUnits = () => {
  const { importUnits } = useUnits();
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);

        const success = await importUnits(jsonData);
        if (success) {
          setSnackbar({ open: true, message: "✅ Units imported successfully!", severity: "success" });
        } else {
          setSnackbar({ open: true, message: "❌ Failed to import units.", severity: "error" });
        }
      } catch (error) {
        console.error("❌ Error reading file:", error);
        setSnackbar({ open: true, message: "❌ Invalid file format.", severity: "error" });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Box>
      <input
        type="file"
        accept=".xlsx, .xls, .csv"
        style={{ display: "none" }}
        id="import-file"
        onChange={handleFileUpload}
      />
      <label htmlFor="import-file">
        <Button variant="contained" color="primary" component="span">
          📂 Import Units
        </Button>
      </label>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ImportUnits;
