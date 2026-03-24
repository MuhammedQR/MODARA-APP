import React, { useState, useEffect } from "react";
import { Box, Toolbar, useMediaQuery, useTheme, CircularProgress } from "@mui/material";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import api from "../../apiService";

const drawerWidth = 240;

const Layout = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [sidebarOpen, setSidebarOpen] = useState(!isSmallScreen);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  // const [userData, setUserData] = useState(null);


  useEffect(() => {
    const savedProperty = localStorage.getItem("selectedProperty");
    if (savedProperty) {
      setSelectedProperty(JSON.parse(savedProperty));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    setSidebarOpen(!isSmallScreen);
  }, [isSmallScreen]);
 
  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar
        open={sidebarOpen}
        drawerWidth={drawerWidth}
        setSidebarOpen={setSidebarOpen}
        selectedProperty={selectedProperty}
      />

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          transition: "margin-left 0.3s ease-in-out, width 0.3s ease-in-out",
          // marginLeft: sidebarOpen ? `${drawerWidth}px` : "60px",
          width: `calc(100% - ${sidebarOpen ? drawerWidth : 60}px)`,
        }}
      >
        <Navbar
          sidebarOpen={sidebarOpen}
          drawerWidth={drawerWidth}
          selectedProperty={selectedProperty}
          setSelectedProperty={setSelectedProperty}
          // userData={userData}
        />

        <Toolbar />

        {/* ✅ تمرير `selectedProperty` بأمان لمنع الخطأ */}
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: "#f9f9f9",
            padding: 3,
            overflow: "auto",
          }}
        >
          {loading ? (
            <CircularProgress />
          ) : (
            <Outlet context={{ selectedProperty: selectedProperty || null }} />
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
