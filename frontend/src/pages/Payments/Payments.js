import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Menu,
  MenuItem,
  TextField
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import { useProperty } from "../../Contexts/PropertyContext";
import api from "../../apiService";

const PaymentsPage = () => {
  const { userData } = useProperty();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchPayments = async (searchTerm = "") => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/payments/${userData.databaseName}/payments`, {
        params: { searchTerm }
      });
      setPayments(response.data || []);
    } catch (error) {
      console.error("❌ Error fetching payments:", error);
      setError("Failed to load payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userData?.databaseName) return;
    fetchPayments();
  }, [userData]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    fetchPayments(event.target.value);
  };

  const handleMenuOpen = (event, payment) => {
    setAnchorEl(event.currentTarget);
    setSelectedPayment(payment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = async () => {
    if (!selectedPayment) return;
    try {
      await api.delete(`/payments/${userData.databaseName}/payments/${selectedPayment.id}`);
      setPayments((prevPayments) => prevPayments.filter((p) => p.id !== selectedPayment.id));
      handleMenuClose();
    } catch (error) {
      console.error("❌ Error deleting payment:", error);
    }
  };

  const handleDetailsOpen = (payment) => {
    setSelectedPayment(payment);
    setDetailsOpen(true);
  };

  const handleDetailsClose = () => {
    setDetailsOpen(false);
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: "bold", mb: 3 }}>
        💳 Payment Management
      </Typography>

      <TextField
        label="Search Payments"
        variant="outlined"
        fullWidth
        value={searchTerm}
        onChange={handleSearchChange}
        helperText="Search by Contract ID, Amount, Payment Method, or Status"

        sx={{ mb: 3 }}
      />

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error" sx={{ textAlign: "center" }}>{error}</Typography>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Contract ID</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Payment Date</TableCell>
                <TableCell>Payment Method</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{payment.id}</TableCell>
                  <TableCell>{payment.contractId}</TableCell>
                  <TableCell>${payment.amount}</TableCell>
                  <TableCell>{new Date(payment.paymentDate).toLocaleDateString()}</TableCell>
                  <TableCell>{payment.paymentMethod}</TableCell>
                  <TableCell>{payment.status}</TableCell>
                  <TableCell>
                    <IconButton onClick={(event) => handleMenuOpen(event, payment)}>
                      <MoreVertIcon />
                    </IconButton>
                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                      <MenuItem onClick={() => handleDetailsOpen(payment)}>
                        <VisibilityIcon sx={{ mr: 1 }} /> View Details
                      </MenuItem>
                      <MenuItem onClick={handleDelete}>
                        <DeleteIcon sx={{ mr: 1 }} /> Delete
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={detailsOpen} onClose={handleDetailsClose}>
        <DialogTitle>Payment Details</DialogTitle>
        <DialogContent>
          {selectedPayment && (
            <Box>
              <Typography><strong>ID:</strong> {selectedPayment.id}</Typography>
              <Typography><strong>Contract ID:</strong> {selectedPayment.contractId}</Typography>
              <Typography><strong>Amount:</strong> ${selectedPayment.amount}</Typography>
              <Typography><strong>Payment Date:</strong> {new Date(selectedPayment.paymentDate).toLocaleDateString()}</Typography>
              <Typography><strong>Payment Method:</strong> {selectedPayment.paymentMethod}</Typography>
              <Typography><strong>Status:</strong> {selectedPayment.status}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDetailsClose} color="primary">Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PaymentsPage;
