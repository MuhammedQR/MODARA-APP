import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  Alert,
  InputAdornment,
  IconButton,
  Fade,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { loginUser } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!email || !password) {
      setSnackbar({
        open: true,
        message: "Email and password are required",
        severity: "error",
      });
      return;
    }
  
    setIsLoading(true);
    try {
      const response = await loginUser({ email, password });
  
      console.log("Login response:", response); // ⬅️ تتبع الاستجابة القادمة من السيرفر
  
      if (response.message === "Login successful") {
        setSnackbar({
          open: true,
          message: "Login successful",
          severity: "success",
        });
        setTimeout(() => navigate("/"), 1500);
      } else {
        setSnackbar({
          open: true,
          message: response.message || "Login failed",
          severity: "error",
        });
      }
    } catch (error) {
      console.error("Login failed:", error);
      setSnackbar({
        open: true,
        message: error.message || "An error occurred during login",
        severity: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };
  

  const handleSnackbarClose = () => setSnackbar({ ...snackbar, open: false });

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#282930",
      }}
    >
      <Box sx={{ textAlign: "center", marginBottom: "20px" }}>
        <Typography variant="h3" sx={{ color: "#ffffff" }}>Welcome to MODARA</Typography>
        <Typography variant="h6" sx={{ color: "#b0b0b0" }}>Manage your business with ease</Typography>
      </Box>
      <Box
        sx={{
          maxWidth: "400px",
          width: "100%",
          boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
          borderRadius: "12px",
          backgroundColor: "#fff",
          padding: "30px",
          overflow: "hidden",
        }}
      >
        <Typography variant="h4" gutterBottom textAlign="center">
          Login
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ position: "relative" }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              disabled={isLoading}
              sx={{ marginTop: "20px" }}
            >
              Login
            </Button>
            {isLoading && (
              <CircularProgress
                size={24}
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              />
            )}
          </Box>
        </form>
        <Typography
          variant="body2"
          textAlign="center"
          sx={{ marginTop: "10px" }}
        >
          Don&apos;t have an account?{" "}
          <Link to="/register" style={{ textDecoration: "none", color: "#1976d2" }}>
            Register here
          </Link>
        </Typography>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={Fade}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;
 