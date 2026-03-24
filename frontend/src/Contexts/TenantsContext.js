import React, { createContext, useContext, useReducer, useEffect } from "react";
import api from "../apiService"; // تأكد من أن المسار صحيح
import { useProperty } from "./PropertyContext";

const TenantsContext = createContext();

// ✅ الحالة الأولية
const initialState = {
  tenants: [],
  selectedTenant: null,
  loading: false,
  errorMessage: "",
  successMessage: "",
  snackbarOpen: false,
  editDialogOpen: false,
  addDialogOpen: false, // ✅ لإضافة مستأجر جديد
  detailsOpen: false,
};

// ✅ دالة تقليل الحالة
const tenantsReducer = (state, action) => {
  switch (action.type) {
    case "SET_TENANTS":
      return { ...state, tenants: action.payload, loading: false };
    case "SET_SELECTED_TENANT":
      return { ...state, selectedTenant: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return {
        ...state,
        errorMessage: action.payload,
        successMessage: "",
        snackbarOpen: true,
      };
    case "SET_SUCCESS":
      return {
        ...state,
        successMessage: action.payload,
        errorMessage: "",
        snackbarOpen: true,
      };
    case "CLEAR_MESSAGES":
      return {
        ...state,
        errorMessage: "",
        successMessage: "",
        snackbarOpen: false,
      };
    case "TOGGLE_SNACKBAR":
      return { ...state, snackbarOpen: action.payload };
    case "TOGGLE_EDIT_DIALOG":
      return { ...state, editDialogOpen: action.payload };
    case "TOGGLE_ADD_DIALOG":
      return { ...state, addDialogOpen: action.payload };
    case "TOGGLE_DETAILS_DIALOG":
      return { ...state, detailsOpen: action.payload };
    default:
      return state;
  }
};

// ✅ مزود السياق
export const TenantsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(tenantsReducer, initialState);
  const { userData, selectedProperty } = useProperty();

  // ✅ تحميل المستأجرين عند تحميل الصفحة
  useEffect(() => {
    if (userData?.databaseName) {
      fetchTenants();
    }
  }, [userData]);
  // ✅ جلب قائمة المستأجرين
  const fetchTenants = async () => {
    if (!userData?.databaseName || !selectedProperty?.id) return;

    dispatch({ type: "SET_LOADING", payload: true });

    try {
      const response = await api.get(
        `tenants/${userData.databaseName}/tenants?propertyId=${selectedProperty.id}`
      );

      console.log("✅ Tenants fetched:", response.data);
      dispatch({ type: "SET_TENANTS", payload: response.data || [] });
    } catch (error) {
      console.error(
        "❌ Fetch tenants error:",
        error.response?.data || error.message
      );
      dispatch({
        type: "SET_ERROR",
        payload: "🚨 Failed to load tenants. Please try again later.",
      });
    }
  };

  // 📌 تحميل المستأجرين عند تحميل الصفحة أو عند تغيير العقار المختار
  useEffect(() => {
    if (userData?.databaseName && selectedProperty?.id) {
      fetchTenants();
    }
  }, [userData?.databaseName, selectedProperty?.id]);

  const addTenant = async (tenantData) => {
    if (!userData?.databaseName || !selectedProperty?.id) return;

    try {
      const response = await api.post(
        `tenants/${userData.databaseName}/tenants`,
        { ...tenantData, propertyId: selectedProperty.id }
      );

      if (response.data) {
        dispatch({
          type: "SET_TENANTS",
          payload: [...state.tenants, response.data.tenant], // ✅ تحديث القائمة بالمستأجر الجديد فقط
        });

        dispatch({
          type: "SET_SUCCESS",
          payload: response.data.message || "✅ Tenant added successfully!",
        });

        // ✅ فقط عند نجاح العملية، يتم إغلاق النافذة وإعادة تحميل المستأجرين
        dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false });

        // await fetchTenants(); // ✅ تحديث القائمة فقط عند نجاح العملية

        return true;
      }
    } catch (error) {
      console.error(
        "❌ Error adding tenant:",
        error.response?.data || error.message
      );

      let errorMessage = "🚨 Failed to add tenant.";
      if (error.response?.data?.error) {
        switch (error.response.data.error) {
          case "VALIDATION_ERROR":
            errorMessage =
              "🚨 جميع الحقول مطلوبة: الاسم الأول، الاسم الأخير، رقم الهاتف، البريد الإلكتروني، واسم الشركة.";
            break;
          case "DUPLICATE_TENANT":
            errorMessage =
              "🚨 البريد الإلكتروني مستخدم بالفعل من قبل مستأجر آخر.";
            break;
          case "INTERNAL_SERVER_ERROR":
            errorMessage = "🚨 حدث خطأ غير متوقع أثناء إنشاء المستأجر.";
            break;
          default:
            errorMessage = error.response.data.message || "🚨 خطأ غير معروف.";
        }
      }

      dispatch({ type: "SET_ERROR", payload: errorMessage });

      return false;
      // ❌ لا تعيد تحميل البيانات ولا تغلق النافذة عند حدوث خطأ
    }
  };

  // ✅ تعديل بيانات مستأجر
  const updateTenant = async (tenantId, updatedData) => {
    if (!userData?.databaseName) return;

    try {
      await api.put(
        `tenants/${userData.databaseName}/tenants/${tenantId}`,
        updatedData
      );

      const updatedTenants = state.tenants.map((tenant) =>
        tenant.id === tenantId ? { ...tenant, ...updatedData } : tenant
      );

      dispatch({ type: "SET_TENANTS", payload: updatedTenants });
      dispatch({
        type: "SET_SUCCESS",
        payload: "✅ Tenant updated successfully!",
      });
      dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false }); // إغلاق النافذة بعد التعديل
    } catch (error) {
      console.error(
        "❌ Error updating tenant:",
        error.response?.data || error.message
      );
      dispatch({ type: "SET_ERROR", payload: "🚨 Failed to update tenant." });
    }
  };

  // ✅ حذف مستأجر
  const deleteTenant = async (tenantId) => {
    if (!userData?.databaseName) return;

    try {
      await api.delete(`tenants/${userData.databaseName}/tenants/${tenantId}`);

      // ✅ تحديث القائمة بعد الحذف
      dispatch({
        type: "SET_TENANTS",
        payload: state.tenants.filter((tenant) => tenant.id !== tenantId),
      });

      dispatch({
        type: "SET_SUCCESS",
        payload: "✅ Tenant deleted successfully!",
      });
    } catch (error) {
      console.error(
        "❌ Error deleting tenant:",
        error.response?.data || error.message
      );

      const errorMessage =
        error.response?.data?.error === "TENANT_HAS_ACTIVE_CONTRACT"
          ? "🚨 Cannot delete tenant with an active contract."
          : "🚨 Failed to delete tenant.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const importTenants = async (tenantsData) => {
    if (!userData?.databaseName) return false;
  
    try {
      const response = await api.post(
        `/tenants/${userData.databaseName}/import`,
        { tenants: tenantsData }
      );
  
      if (response.status === 200) {
        dispatch({ type: "SET_TENANTS", payload: response.data.tenants });
        dispatch({ type: "SET_SUCCESS", payload: "✅ Tenants imported successfully!" });
        return true;
      } else {
        throw new Error(response.data.message || "Failed to import tenants.");
      }
    } catch (error) {
      console.error("❌ Error importing tenants:", error);
      const errorMessage =
        error.response?.data?.message || "An unexpected error occurred while importing tenants.";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
      return false;
    }
  };
  

  return (
    <TenantsContext.Provider
      value={{
        state,
        dispatch,
        fetchTenants,
        addTenant,
        updateTenant,
        deleteTenant,
        importTenants,
      }}
    >
      {children}
    </TenantsContext.Provider>
  );
};

// ✅ هوك لاستخدام سياق المستأجرين
export const useTenants = () => {
  const context = useContext(TenantsContext);
  if (!context) {
    throw new Error("useTenants must be used within a TenantsProvider");
  }
  return context;
};
