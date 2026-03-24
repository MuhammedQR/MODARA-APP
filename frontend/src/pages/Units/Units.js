import React, { useEffect } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Snackbar,
  Alert,
  Button,
} from "@mui/material";
import { useUnits } from "../../Contexts/UnitsContext";
import AddUnit from "../../components/PropertyManagement/Units/AddUnit";
import UnitsTable from "../../components/PropertyManagement/Units/UnitsTable";
import ImportUnits from "../../services/ImportUnits";
// import EditUnitDialog from "../../components/PropertyManagement/Units/EditUnitDialog";
// import ViewUnitDialog from "../../components/PropertyManagement/Units/ViewUnitDialog";

const UnitsPage = () => {
  const { state, dispatch, fetchUnits } = useUnits();

  useEffect(() => {
    fetchUnits();
  }, []);

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4">🏢 Unit Management</Typography>

      {/* نافذة إضافة وحدة */}
      <AddUnit
        open={state.addDialogOpen}
        onClose={() => dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })}
      />

      <ImportUnits/>
   

      {state.loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <UnitsTable
          units={state.units}
          onView={(unit) =>
            dispatch({ type: "SET_SELECTED_UNIT", payload: unit }) ||
            dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: true })
          }
          onEdit={(unit) =>
            dispatch({ type: "SET_SELECTED_UNIT", payload: unit }) ||
            dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: true })
          }
        />
      )}

      {/* نافذة تعديل الوحدة */}
      {/* <EditUnitDialog
        open={state.editDialogOpen}
        onClose={() => dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false })}
        unit={state.selectedUnit}
      /> */}

      {/* نافذة عرض تفاصيل الوحدة */}
      {/* <ViewUnitDialog
        open={state.detailsOpen}
        onClose={() =>
          dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: false })
        }
        unit={state.selectedUnit}
      /> */}


      {/* رسائل الإشعارات (نجاح/خطأ) */}
      <Snackbar
        open={state.snackbarOpen}
        autoHideDuration={5000}
        onClose={() => dispatch({ type: "CLEAR_MESSAGES" })}
      >
        {state.errorMessage ? (
          <Alert
            onClose={() => dispatch({ type: "CLEAR_MESSAGES" })}
            severity="error"
            variant="filled"
          >
            {state.errorMessage}
          </Alert>
        ) : state.successMessage ? (
          <Alert
            onClose={() => dispatch({ type: "CLEAR_MESSAGES" })}
            severity="success"
            variant="filled"
          >
            {state.successMessage}
          </Alert>
        ) : null}
      </Snackbar>
    </Box>
  );
};

export default UnitsPage;
  