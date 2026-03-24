import React, { useEffect } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import ContractsTable from "../../components/Contract/ContractList/ContractList";
import AddContract from "../../components/Contract/ContractForm";
import EditContract from "../../components/Contract/EditContractForm/EditContractForm";
import ContractDetailsDialog from "../../components/Contract/ContractDetails/ContractDetails";
import { useProperty } from "../../Contexts/PropertyContext";
import { useContract } from "../../Contexts/ContractContext";

const Contracts = () => {
  const { userData, selectedProperty } = useProperty();
  const { state, dispatch, fetchContracts } = useContract();

  useEffect(() => {
    if (userData?.databaseName && selectedProperty) {
      fetchContracts(userData.databaseName, selectedProperty.id);
    }
  }, [selectedProperty, userData]);

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: "bold", mb: 3 }}>
        📜 Contracts Management
      </Typography>

      {selectedProperty ? (
        <>
          <Button
            variant="contained"
            color="primary"
            onClick={() =>
              dispatch({ type: "TOGGLE_ADD_DIALOG", payload: true })
            }
          >
            ➕ Add Contract
          </Button>

          {state.loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
              <CircularProgress />
            </Box>
          ) : (
            <ContractsTable contracts={state.contracts} />
          )}

          <AddContract
            open={state.addDialogOpen}
            onClose={() =>
              dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })
            }
          />
        </>
      ) : (
        <Typography variant="h6" sx={{ textAlign: "center", mt: 5 }}>
          🚨 Please select a property to view contracts.
        </Typography>
      )}

      <Snackbar
        open={state.snackbarOpen}
        autoHideDuration={5000}
        onClose={() => dispatch({ type: "TOGGLE_SNACKBAR", payload: false })}
      >
        {state.errorMessage ? (
          <Alert severity="error" variant="filled">
            {state.errorMessage}
          </Alert>
        ) : state.successMessage ? (
          <Alert severity="success" variant="filled">
            {state.successMessage}
          </Alert>
        ) : null}
      </Snackbar>

      <ContractDetailsDialog
        open={state.detailsOpen}
        onClose={() =>
          dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: false })
        }
        contract={state.selectedContract}
      />
      <EditContract
        open={state.editDialogOpen}
        onClose={() => dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false })}
        contract={state.selectedContract}
        fetchContracts={fetchContracts}  // ✅ تمرير الدالة
      />
    </Box>
  );
};

export default Contracts;
