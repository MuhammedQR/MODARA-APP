import { styled } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";

// Register container
export const RegisterContainer = styled(Grid)(({ theme }) => ({
  height:"100vh",
  display: "flex",
  background: "linear-gradient(to right, #282930, #ffffff)",
}));

// Welcome section
export const WelcomeSection = styled(Grid)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  color: theme.palette.common.white,
  background: "rgba(0, 0, 0, 0.6)",
  padding: theme.spacing(2.5),
  textAlign: "center",
  ".welcome-title": {
    fontSize: theme.typography.h4.fontSize,
  },
  ".welcome-subtitle": {
    marginTop: theme.spacing(2),
    color: theme.palette.grey[400],
    fontSize: theme.typography.body1.fontSize,
  },
}));

// Form section
export const FormSection = styled(Grid)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  background: "rgba(255, 255, 255, 0.9)",
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  [theme.breakpoints.up("md")]: {
    borderRadius: `${theme.shape.borderRadius}px 0 0 ${theme.shape.borderRadius}px`,
  },
  ".submit-container": {
    position: "relative",
    marginTop: theme.spacing(2.5),
    ".loading-spinner": {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
    },
  },
  ".login-redirect": {
    marginTop: theme.spacing(2),
    fontSize: theme.typography.caption.fontSize,
    ".login-link": {
      color: theme.palette.primary.main,
      textDecoration: "none",
      "&:hover": {
        textDecoration: "underline",
      },
    },
  },
}));

// Form container
export const FormContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  maxWidth: theme.spacing(50),
  margin: "0 auto",
  padding: theme.spacing(3),
  boxShadow: theme.shadows[3],
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
}));

// Name fields container
export const NameFieldsContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(1), // Reduced gap for smaller fields  
}));

// Submit container
export const SubmitContainer = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(2),
}));

// Styled Snackbar Alert
export const StyledSnackbarAlert = styled(Alert)({
  width: "100%",
});