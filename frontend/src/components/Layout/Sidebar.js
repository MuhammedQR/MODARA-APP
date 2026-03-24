import React, { useEffect, useState } from "react";
import {
  Drawer,
  Toolbar,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Divider,
  Box,
  Tooltip,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import {
  Dashboard as DashboardIcon,
  Apartment as ApartmentIcon,
  Business as BusinessIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Payment as PaymentIcon,
  Event as EventIcon,
  Settings as SettingsIcon,
  Home as HomeIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

const Sidebar = ({ open, drawerWidth, setSidebarOpen, selectedProperty }) => {
  const location = useLocation();
  const [propertyName, setPropertyName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");

  /** ✅ تحديث اسم العقار والعنوان عند تغييره */
  useEffect(() => {
    if (selectedProperty) {
      setPropertyName(selectedProperty.name);
      setPropertyAddress(selectedProperty.address);
    }
  }, [selectedProperty]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <Drawer
      variant="permanent"
      sx={{
        flexShrink: 0,
        whiteSpace: "nowrap",
        transition: "width 0.3s ease-in-out",
        width: open ? drawerWidth : 60,
        height: "100vh",
        [`& .MuiDrawer-paper`]: {
          width: open ? drawerWidth : 60,
          boxSizing: "border-box",
          transition: "width 0.3s ease-in-out",
          overflowX: "hidden",
          overflowY: "auto",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          "&::-webkit-scrollbar": {
            width: 0,
            display: "none",
          },
        },
      }}
    >
      {/* ✅ شريط التحكم بالأيقونات */}
      <Toolbar
        sx={{
          color: "#555",
          display: "flex",
          alignItems: "center",
          justifyContent: open ? "space-between" : "center",
          width: "100%",
          padding: 2,
          minHeight: "64px",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            transition: "opacity 0.3s ease-in-out",
            opacity: open ? 1 : 0,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          MODARA
        </Typography>
        <IconButton onClick={() => setSidebarOpen((prev) => !prev)} sx={{ color: "#555" }}>
          {open ? <CloseIcon /> : <MenuIcon />}
        </IconButton>
      </Toolbar>

      <Divider />

      {/* ✅ قسم إدارة العقار الحالي
      {selectedProperty && (
        <>
          <Box sx={{ padding: "10px 16px" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
              {propertyName}
            </Typography>
            <Typography variant="body2" sx={{ color: "#777" }}>
              {propertyAddress}
            </Typography>
          </Box>
          <Divider />
        </>
      )} */}

      <Box sx={{ flexGrow: 1, overflowY: "auto", overflowX: "hidden" }}>
        <List>
          {/* ✅ عرض العقار العام */}
          <ListItem button component={Link} to="/" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Overview" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <DashboardIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Overview" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ الوحدات والمكاتب */}
          <ListItem button component={Link} to="/unitsAndOffices" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Units & Offices" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <ApartmentIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Units & Offices" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ المستأجرون */}
          <ListItem button component={Link} to="/tenants" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Tenants" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <PeopleIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Tenants" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ العقود */}
          <ListItem button component={Link} to="/contracts" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Contracts" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <AssignmentIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Contracts" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ المدفوعات */}
          <ListItem button component={Link} to="/payments" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Payments" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <PaymentIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Payments" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ الجدولة */}
          <ListItem button component={Link} to="/scheduling" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Scheduling" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <EventIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Scheduling" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ الإعدادات */}
          <ListItem button component={Link} to="/settings" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Settings" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <SettingsIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Settings" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>

          {/* ✅ الصفحة الرئيسية */}
          <ListItem button component={Link} to="/home" sx={{ padding: "10px" }}>
            <Tooltip title={!open ? "Home" : ""} placement="right">
              <ListItemIcon sx={{ minWidth: 40, color: "#555" }}>
                <HomeIcon />
              </ListItemIcon>
            </Tooltip>
            <ListItemText primary="Home" sx={{ opacity: open ? 1 : 0 }} />
          </ListItem>
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
