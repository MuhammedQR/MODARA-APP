import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  CircularProgress,
  Button,
  Box,
  Alert,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useProperty } from "../../Contexts/PropertyContext";
import api from "../../apiService";
import AddProperty from "../PropertyManagement/AddProperty"; // ✅ استيراد مكون "إضافة عقار"

const Navbar = ({ sidebarOpen, drawerWidth }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [propertyAnchorEl, setPropertyAnchorEl] = useState(null);
  const { userData, properties, selectedProperty, selectProperty, loading } = useProperty();
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  // ✅ التحكم في فتح وإغلاق نافذة "إضافة عقار"
  const [openAddProperty, setOpenAddProperty] = useState(false);
  const [showAlert, setShowAlert] = useState(false); // ✅ تأخير عرض التنبيه حتى يتم جلب البيانات

  useEffect(() => {
    if (!loading) {
      // ✅ تأخير عرض رسالة التحذير حتى يتم جلب البيانات بالكامل
      setShowAlert(properties.length === 0);
    }
  }, [loading, properties]);

  const handlePropertyClick = (event) => {
    setPropertyAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setPropertyAnchorEl(null);
  };

  const handleSelectProperty = (property) => {
    selectProperty(property);
    handleMenuClose();
  };

  const handleLogout = async () => {
    try {
      await api.post(`/auth/logout`, {}, { withCredentials: true });
      navigate("/login");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          width: `calc(100% - ${sidebarOpen ? drawerWidth : 60}px)`,
          marginLeft: sidebarOpen ? `${drawerWidth}px` : "60px",
          transition: "margin-left 0.3s ease-in-out, width 0.3s ease-in-out",
        }}
      >
        <Toolbar>
          <Box sx={{ flexGrow: 1, cursor: "pointer" }} onClick={handlePropertyClick}>
            <Typography variant="h6" noWrap>
              Tower Management - {selectedProperty ? selectedProperty.name : "No Property"}
            </Typography>

            {/* ✅ عرض التنبيه فقط بعد تحميل البيانات وإذا لم تكن هناك عقارات */}
            {!loading && showAlert && (
              <Alert
                severity="warning"
                sx={{ mt: 1, display: "flex", alignItems: "center",position:"fixed" }}
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => setOpenAddProperty(true)}
                  >
                    Add Property
                  </Button>
                }
              >
                No properties found. Please add one to continue.
              </Alert>
            )}
          </Box>

          {/* ✅ القائمة المنسدلة لاختيار أو إدارة العقار */}
          <Menu anchorEl={propertyAnchorEl} open={Boolean(propertyAnchorEl)} onClose={handleMenuClose}>
            {properties.length > 0 ? (
              <>
                <MenuItem disabled sx={{ fontWeight: "bold", color: "#333" }}>
                  {selectedProperty ? selectedProperty.name : "No Property Selected"}
                </MenuItem>
                <MenuItem onClick={() => navigate(`/properties/${selectedProperty?.id}/manage`)}>
                  Manage Property
                </MenuItem>
                <MenuItem disabled sx={{ fontWeight: "bold", color: "#333" }}>
                  Select Another Property:
                </MenuItem>
                {properties.map((property) => (
                  <MenuItem key={property.id} onClick={() => handleSelectProperty(property)}>
                    {property.name}
                  </MenuItem>
                ))}
              </>
            ) : (
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  setOpenAddProperty(true);
                }}
                sx={{ fontWeight: "bold", color: "#D32F2F" }}
              >
                No Properties Found - Add One
              </MenuItem>
            )}

            {/* ✅ زر "إضافة عقار" */}
            <MenuItem
              onClick={() => {
                handleMenuClose();
                setOpenAddProperty(true);
              }}
              sx={{ fontWeight: "bold", color: "#1976D2" }}
            >
              + Add Property
            </MenuItem>
          </Menu>

          {loading ? (
            <CircularProgress size={24} />
          ) : (
            <>
              <Avatar
                src={userData?.avatar || ""}
                sx={{
                  marginRight: 1,
                  cursor: "pointer",
                  bgcolor: userData?.avatar ? "transparent" : "#eeeeee",
                }}
                onClick={(event) => setAnchorEl(event.currentTarget)}
              >
                {!userData?.avatar && userData?.name ? userData.name[0].toUpperCase() : ""}
              </Avatar>
              {!isSmallScreen && <Typography variant="body1">{userData?.name || "User"}</Typography>}
            </>
          )}

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            {isSmallScreen && (
              <MenuItem disabled sx={{ fontWeight: "bold", color: "#333" }}>
                {userData?.name || "User"}
              </MenuItem>
            )}
            <MenuItem onClick={() => navigate("/profile")}>Profile</MenuItem>
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* ✅ نافذة إضافة عقار */}
      <AddProperty
        databaseName={userData?.databaseName}
        open={openAddProperty}
        onClose={() => {
          setOpenAddProperty(false);
          setShowAlert(false); // ✅ إغلاق التنبيه عند إضافة عقار جديد
        }}
      />
    </>
  );
};

export default Navbar;
