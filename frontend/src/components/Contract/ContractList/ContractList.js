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
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import api from "../../../apiService";
import { useProperty } from "../../../Contexts/PropertyContext";
import { useContract } from "../../../Contexts/ContractContext";
import ConfirmationDialog from "../../../components/ConfirmationDialog"; // ✅ استيراد مكون التأكيد

const ContractsTable = () => {
  const { state, dispatch } = useContract();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedContract, setLocalSelectedContract] = useState(null);
  const { userData } = useProperty();
  const [confirmOpen, setConfirmOpen] = useState(false); // ✅ حالة نافذة التأكيد

  // ✅ دالة تنسيق التاريخ إلى "DD/MM/YYYY"
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleMenuOpen = (event, contract) => {
    setAnchorEl(event.currentTarget);
    setLocalSelectedContract(contract);
    console.log("📌 Contract selected for actions:", contract);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleViewDetails = () => {
    if (selectedContract) {
      console.log(
        "✅ Correctly setting contract:",
        JSON.stringify(selectedContract, null, 2)
      );
      dispatch({
        type: "SET_SELECTED_CONTRACT",
        payload: { ...selectedContract },
      });
      dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: true });
    } else {
      console.error("🚨 No contract selected before opening details.");
    }
    handleMenuClose();
  };

  const handleEdit = () => {
    if (selectedContract) {
      console.log(
        "✏️ Editing contract:",
        JSON.stringify(selectedContract, null, 2)
      );
      dispatch({
        type: "SET_SELECTED_CONTRACT",
        payload: { ...selectedContract },
      });
      dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: true });
    } else {
      console.error("🚨 No contract selected for editing.");
    }
    handleMenuClose();
  };

  // ✅ فتح نافذة التأكيد قبل تنفيذ الحذف
  const handleDeleteClick = () => {
    if (selectedContract) {
      setConfirmOpen(true);
    }
    handleMenuClose();
  };

  // ✅ تأكيد الحذف بعد الموافقة
  const handleConfirmDelete = async () => {
    setConfirmOpen(false); // إغلاق نافذة التأكيد

    if (!selectedContract || !selectedContract.id || !userData?.databaseName) {
      dispatch({
        type: "SET_ERROR",
        payload: "🚨 Invalid contract data. Please try again.",
      });
      return;
    }

    try {
      await api.delete(
        `contracts/${userData.databaseName}/contracts/${selectedContract.id}`
      );

      dispatch({
        type: "SET_CONTRACTS",
        payload: state.contracts.filter(
          (contract) => contract.id !== selectedContract.id
        ),
      });
      dispatch({
        type: "SET_SUCCESS",
        payload: "✅ Contract deleted successfully!",
      });
    } catch (error) {
      dispatch({
        type: "SET_ERROR",
        payload:
          error.response?.data?.message ||
          "🚨 Failed to delete contract. Please try again.",
      });
    }
  };

  return (
    <>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Company Name</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Rental Value</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {state.contracts.length > 0 ? (
              state.contracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell>{contract.id || "N/A"}</TableCell>
                  <TableCell>{contract.companyName || "N/A"}</TableCell>
                  <TableCell>{formatDate(contract.startDate)}</TableCell>
                  <TableCell>{formatDate(contract.endDate)}</TableCell>
                  <TableCell>{contract.status || "N/A"}</TableCell>
                  <TableCell>{contract.rentalAmount || "N/A"}</TableCell>
                  <TableCell>
                    <IconButton
                      onClick={(event) => handleMenuOpen(event, contract)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={handleMenuClose}
                    >
                      <MenuItem onClick={handleViewDetails}>
                        <VisibilityIcon sx={{ mr: 1 }} /> View Details
                      </MenuItem>
                      <MenuItem onClick={handleEdit}>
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
                  No contracts available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ✅ نافذة التأكيد للحذف */}
      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message="Are you sure you want to delete the contract for "
        highlightText={selectedContract?.companyName || "this company"}
      />
    </>
  );
};

export default ContractsTable;
