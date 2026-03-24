import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2", // اللون الأساسي
    },
    secondary: {
      main: "#dc004e", // اللون الثانوي
    },
    background: {
      default: "#f4f6f8", // لون الخلفية الافتراضي
      paper: "#ffffff", // لون الخلفية للأوراق
    },
    text: {
      primary: "#000000", // لون النص الأساسي
      secondary: "#5f6368", // لون النص الثانوي
    },
  },
  typography: {
    fontFamily: `"Roboto", "Helvetica", "Arial", sans-serif`, // الخط الافتراضي
    fontSize: 14, // حجم الخط الافتراضي
    h1: {
      fontSize: "2.5rem",
      fontWeight: 500,
    },
    h2: {
      fontSize: "2rem",
      fontWeight: 500,
    },
    body1: {
      fontSize: "1rem",
    },
    body2: {
      fontSize: "0.875rem",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px", // تعديل الشكل الافتراضي للأزرار
          textTransform: "none", // تعطيل النصوص الكبيرة
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          padding: "10px", // مسافة الحشوة الافتراضية
          borderRadius: "0px", // الحواف الافتراضية
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          margin: 0, // إزالة الهوامش الافتراضية
          padding: 0, // إزالة الحشوة الافتراضية
          backgroundColor: "#f4f6f8", // لون الخلفية الافتراضي
          height: "100vh", // جعل الصفحة تمتد لكامل الطول
        },
        html: {
          margin: 0, // إزالة الهوامش للجذر
          padding: 0,
          height: "100%",
        },
      },
    },
  },
});

export default theme;
