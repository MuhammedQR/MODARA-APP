import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ConfirmationDialog from "../../ConfirmationDialog"; // ✅ مكون تأكيد الحذف
import { useTenants } from "../../../Contexts/TenantsContext";

const TenantsTable = () => {
  const { state, dispatch, deleteTenant } = useTenants();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleMenuOpen = (event, tenant) => {
    setAnchorEl(event.currentTarget);
    setSelectedTenant(tenant);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    setConfirmOpen(true);
    handleMenuClose();
  };

  const handleConfirmDelete = async () => {
    setConfirmOpen(false);
    if (!selectedTenant) return;
  
    try {
      await deleteTenant(selectedTenant.id);
    } catch (error) {
      console.error("❌ Error deleting tenant:", error.response?.data || error.message);
  
      // ✅ التحقق من نوع الخطأ وعرض رسالة مناسبة
      let errorMessage = "❌ Failed to delete tenant.";
      if (error.response?.data?.error === "TENANT_HAS_ACTIVE_CONTRACT") {
        errorMessage = "🚨 Cannot delete tenant with an active contract.";
      }
  
      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };
  

  return (
    <>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Company</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {state.tenants.length > 0 ? (
              state.tenants.map((tenant) => (
                <TableRow key={tenant.id}>
                  <TableCell>{tenant.id}</TableCell>
                  <TableCell>{tenant.firstName} {tenant.lastName}</TableCell>
                  <TableCell>{tenant.phoneNumber}</TableCell>
                  <TableCell>{tenant.email}</TableCell>
                  <TableCell>{tenant.companyName}</TableCell>
                  <TableCell>
                    <IconButton onClick={(event) => handleMenuOpen(event, tenant)}>
                      <MoreVertIcon />
                    </IconButton>
                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                      <MenuItem onClick={() => {
                        dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                        dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: true });
                        handleMenuClose();
                      }}>
                        <VisibilityIcon sx={{ mr: 1 }} /> View
                      </MenuItem>
                      <MenuItem onClick={() => {
                        dispatch({ type: "SET_SELECTED_TENANT", payload: tenant });
                        dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: true });
                        handleMenuClose();
                      }}>
                        <EditIcon sx={{ mr: 1 }} /> Edit
                      </MenuItem>
                      <MenuItem onClick={handleDeleteClick}>
                        <DeleteIcon sx={{ mr: 1 }} /> Delete
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No tenants available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ✅ نافذة التأكيد عند الحذف */}
      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={`Are you sure you want to delete tenant `}
        highlightText={`${selectedTenant?.firstName} ${selectedTenant?.lastName}`}
        />
    </>
  );
};

export default TenantsTable;
