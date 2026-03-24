import React from "react";
import AppRoutes from "./AppRoutes";
import { ThemeProvider } from "@emotion/react";
import theme from "./styles/theme";
import { CssBaseline } from "@mui/material";


const App = () => {
  return (
      <ThemeProvider theme={theme}>
        <CssBaseline /> {/* يطبق التنسيقات الافتراضية */}
        <AppRoutes />
      </ThemeProvider>
  );
};

export default App;
