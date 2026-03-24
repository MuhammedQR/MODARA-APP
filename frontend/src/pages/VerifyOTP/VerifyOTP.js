import React, { useState } from "react";
import { Box, TextField, Button, Typography, Snackbar, Alert } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import API_URL from "../../config"
import axios from "axios";

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { email } = location.state || {}; // جلب البريد الإلكتروني بعد التسجيل

  const [otp, setOtp] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const handleVerify = async () => {
    if (!otp || !email) {
      setSnackbar({ open: true, message: "OTP and Email are required", severity: "error" });
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/auth/verify-otp`, { email, otpCode: otp });
      setSnackbar({ open: true, message: response.data.message, severity: "success" });

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setSnackbar({ open: true, message: error.response?.data?.message || "Verification failed", severity: "error" });
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <Typography variant="h5" gutterBottom>Enter OTP Code</Typography>
      <TextField
        label="OTP Code"
        variant="outlined"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        sx={{ marginBottom: 2 }}
      />
      <Button variant="contained" color="primary" onClick={handleVerify}>Verify</Button>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default VerifyOTP;
