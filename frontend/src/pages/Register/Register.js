import React, { useState } from "react";
import {
  Typography,
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  InputAdornment,
  IconButton,
  Fade,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { registerUser } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";

// استيراد المكونات المخصصة
import {
  RegisterContainer,
  WelcomeSection,
  FormSection,
  StyledSnackbarAlert,
  FormContainer,
  NameFieldsContainer,
  SubmitContainer,
} from "./Register.styles";

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    companyName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const checkPasswordStrength = (password) => {
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[@$!%*?&]/.test(password);

    if (!minLength) return { strength: "Weak", color: "red" };
    if (
      minLength &&
      hasUpperCase &&
      hasLowerCase &&
      hasNumber &&
      hasSpecialChar
    ) {
      return { strength: "Strong", color: "green" };
    }
    return { strength: "Medium", color: "orange" };
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    const {
      firstName,
      lastName,
      phoneNumber,
      companyName,
      email,
      password,
      confirmPassword,
    } = formData;

    if (
      !firstName ||
      !lastName ||
      !phoneNumber ||
      !companyName ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      setSnackbar({
        open: true,
        message: "All fields are required",
        severity: "error",
      });
      return;
    }

    if (password !== confirmPassword) {
      setSnackbar({
        open: true,
        message: "Passwords do not match",
        severity: "error",
      });
      return;
    }

    // التحقق من تعقيد كلمة المرور
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      setSnackbar({
        open: true,
        message:
          "Password must be at least 8 characters long, contain a number, an uppercase, a lowercase letter, and a special character.",
        severity: "error",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await registerUser({
        firstName,
        lastName,
        phoneNumber,
        companyName,
        email,
        password,
      });
  
      if (response.message === "User already exists") {
        setSnackbar({
          open: true,
          message: "This email is already registered. Please use another email.",
          severity: "error",
        });
      } else if (response.message === "User registered successfully. Check your email for OTP.") {
        setSnackbar({
          open: true,
          message: "Registration successful",
          severity: "success",
        });
  
        setTimeout(() => {
          navigate("/verify-otp", { state: { email } });
        }, 1500);
      } else {
        setSnackbar({
          open: true,
          message: response.message || "Registration failed",
          severity: "error",
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: "An error occurred during registration",
        severity: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSnackbarClose = () => setSnackbar({ ...snackbar, open: false });

  return (
    <RegisterContainer container>
      {/* Section: Welcome */}
      <WelcomeSection item xs={12} md={6}>
        <Typography variant="h3" className="welcome-title">
          Welcome to MODARA
        </Typography>
        <Typography variant="h6" className="welcome-subtitle">
          Join us to simplify your business management
        </Typography>
      </WelcomeSection>

      {/* Section: Register Form */}
      <FormSection item xs={12} md={6}>
        <FormContainer component="form" onSubmit={handleSubmit}>
          <Typography variant="h5" gutterBottom align="center">
            Register
          </Typography>
          <NameFieldsContainer>
            <TextField
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              fullWidth
              required
            />
          </NameFieldsContainer>
          <TextField
            label="Phone Number"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            fullWidth
            margin="normal"
            required
          />
          <NameFieldsContainer>
            <TextField
              label="Company Name"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
              margin="normal"
              required
            />
          </NameFieldsContainer>
          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            fullWidth
            margin="normal"
            required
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
          {/* مؤشر قوة كلمة المرور */}
          <Typography
            variant="body2"
            sx={{
              color: checkPasswordStrength(formData.password).color,
              marginTop: "5px",
            }}
          >
            {formData.password
              ? `Password Strength: ${
                  checkPasswordStrength(formData.password).strength
                }`
              : ""}
          </Typography>

          <TextField
            label="Confirm Password"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={handleChange}
            fullWidth
            margin="normal"
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    edge="end"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <SubmitContainer>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              disabled={isLoading}
            >
              Register
            </Button>
            {isLoading && (
              <CircularProgress size={24} className="loading-spinner" />
            )}
          </SubmitContainer>
        </FormContainer>
        <Typography
          variant="body2"
          className="login-redirect"
          align="center"
          marginTop="16px"
        >
          Already have an account?{" "}
          <Link to="/login" className="login-link">
            Login here
          </Link>
        </Typography>
      </FormSection>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={Fade}
      >
        <StyledSnackbarAlert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </StyledSnackbarAlert>
      </Snackbar>
    </RegisterContainer>
  );
};

export default Register;
