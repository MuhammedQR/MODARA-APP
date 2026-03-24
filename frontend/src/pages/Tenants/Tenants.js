import React, { useEffect } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Snackbar,
  Alert,
  Button,
} from "@mui/material";
import { useTenants } from "../../Contexts/TenantsContext"; // ✅ استخدام الـ Context الجديد
import AddTenant from "../../components/Tenants/TenantsForm";
import TenantsTable from "../../components/Tenants/TenantsList";
import EditTenantDialog from "../../components/Tenants/EditTenantDialog";
import ViewTenantDialog from "../../components/Tenants/TenantsDetails";
import ImportTenants from "../../services/ImportTenants";

const TenantsPage = () => {
  const { state, dispatch, fetchTenants } = useTenants();

  useEffect(() => {
    // fetchTenants();
  }, []); // ✅ تحميل البيانات عند الدخول للصفحة

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4">👤 Tenant Management</Typography>
      <ImportTenants sx={{ margin: 3 }}/>
      
      {/* ✅ زر إضافة مستأجر */}
      <Button
        variant="contained"
        color="primary"
        onClick={() => dispatch({ type: "TOGGLE_ADD_DIALOG", payload: true })}
      >
        ➕ Add Tenant
      </Button>

      

      {state.loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TenantsTable
          tenants={state.tenants}
          onView={(tenant) =>
            dispatch({ type: "SET_SELECTED_TENANT", payload: tenant }) ||
            dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: true })
          }
          onEdit={(tenant) =>
            dispatch({ type: "SET_SELECTED_TENANT", payload: tenant }) ||
            dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: true })
          }
        />
      )}

      {/* ✅ نافذة تعديل المستأجر */}
      <EditTenantDialog
        open={state.editDialogOpen}
        onClose={() => dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false })}
        tenant={state.selectedTenant}
      />

      {/* ✅ نافذة عرض تفاصيل المستأجر */}
      <ViewTenantDialog
        open={state.detailsOpen}
        onClose={() =>
          dispatch({ type: "TOGGLE_DETAILS_DIALOG", payload: false })
        }
        tenant={state.selectedTenant}
      />
      <AddTenant
                  open={state.addDialogOpen}
        onClose={() => dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })}
      />
      {/* ✅ رسائل الإشعارات (نجاح/خطأ) */}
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

export default TenantsPage;
