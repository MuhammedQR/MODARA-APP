import React, { createContext, useContext, useReducer, useEffect } from "react";
import api from "../apiService";
import { useProperty } from "./PropertyContext";

const UnitsContext = createContext();

const initialState = {
  units: [],
  unitsFetched: false, // ✅ سطر جديد
  selectedUnit: null,
  loading: false,
  errorMessage: "",
  successMessage: "",
  snackbarOpen: false,
  editDialogOpen: false,
  addDialogOpen: false,
  subUnits: {},
  expandedUnit: null,
};

const unitsReducer = (state, action) => {
  switch (action.type) {
    case "SET_UNITS":
      return { ...state, units: action.payload, loading: false };
    case "SET_SELECTED_UNIT":
      return { ...state, selectedUnit: action.payload };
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
    case "SET_SUBUNITS":
      return {
        ...state,
        subUnits: {
          ...state.subUnits,
          [action.payload.unitId]: action.payload.subUnits,
        },
      };
    case "SET_SELECTED_SUBUNIT":
      return { ...state, selectedSubUnit: action.payload };
    case "TOGGLE_EDIT_SUBUNIT_DIALOG":
      return { ...state, editSubUnitDialogOpen: action.payload };

    case "TOGGLE_EXPANDED_UNIT":
      return { ...state, expandedUnit: action.payload };
    case "SET_UNITS_FETCHED":
      return { ...state, unitsFetched: action.payload };

    default:
      return state;
  }
};

export const UnitsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(unitsReducer, initialState);
  const { userData, selectedProperty } = useProperty();

  useEffect(() => {
    if (userData?.databaseName && selectedProperty?.id) {
      fetchUnits();
    }
  }, [userData, selectedProperty]);

  const fetchUnits = async () => {
    if (state.unitsFetched || !userData?.databaseName || !selectedProperty?.id) return;

    dispatch({ type: "SET_UNITS_FETCHED", payload: true }); // ✅ سطر جديد


    try {
      const response = await api.get(
        `/units/${userData.databaseName}/properties/${selectedProperty.id}/units`
      );
      dispatch({ type: "SET_UNITS", payload: response.data || [] });
    } catch (error) {
      console.error("❌ Error fetching units:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while fetching units.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const addUnit = async (unitData) => {
    if (!userData?.databaseName || !selectedProperty?.id) return;

    try {
      const response = await api.post(
        `/units/${userData.databaseName}/properties/${selectedProperty.id}/units`,
        unitData
      );

      if (response.data) {
        dispatch({
          type: "SET_UNITS",
          payload: [...state.units, response.data.unit],
        });

        dispatch({
          type: "SET_SUCCESS",
          payload: response.data.message || "✅ Unit added successfully!",
        });

        dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false });

        return true;
      }
    } catch (error) {
      console.error("❌ Error adding unit:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while adding the unit.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });

      return false;
    }
  };

  const updateUnit = async (unitId, updatedData) => {
    if (!userData?.databaseName || !selectedProperty?.id) return;

    try {
      const response = await api.put(
        `/units/${userData.databaseName}/properties/${selectedProperty.id}/units/${unitId}`,
        updatedData
      );

      const updatedUnits = state.units.map((unit) =>
        unit.id === unitId ? { ...unit, ...updatedData } : unit
      );

      dispatch({ type: "SET_UNITS", payload: updatedUnits });
      dispatch({
        type: "SET_SUCCESS",
        payload: response.data.message || "✅ Unit updated successfully!",
      });

      dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false });
    } catch (error) {
      console.error("❌ Error updating unit:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while updating the unit.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const deleteUnit = async (unitId) => {
    if (!userData?.databaseName || !selectedProperty?.id) return;

    try {
      const response = await api.delete(
        `/units/${userData.databaseName}/properties/${selectedProperty.id}/units/${unitId}`
      );

      dispatch({
        type: "SET_UNITS",
        payload: state.units.filter((unit) => unit.id !== unitId),
      });

      dispatch({
        type: "SET_SUCCESS",
        payload: response.data.message || "✅ Unit deleted successfully!",
      });
    } catch (error) {
      console.error("❌ Error deleting unit:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while deleting the unit.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const fetchSubUnits = async (unitId) => {
    if (!userData?.databaseName) return;

    try {
      const response = await api.get(
        `/units/${userData.databaseName}/units/${unitId}/sub-units`
      );

      dispatch({
        type: "SET_SUBUNITS",
        payload: { unitId, subUnits: response.data || [] },
      });
    } catch (error) {
      console.error("❌ Error fetching sub-units:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while fetching sub-units.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const addSubUnit = async (unitId, subUnitData) => {
    if (!userData?.databaseName || !unitId) return;

    try {
      const response = await api.post(
        `/units/${userData.databaseName}/units/${unitId}/sub-units`,
        subUnitData
      );

      if (response.data) {
        const updatedSubUnits = { ...state.subUnits };
        if (!updatedSubUnits[unitId]) {
          updatedSubUnits[unitId] = [];
        }
        updatedSubUnits[unitId].push(response.data.subUnit || response.data);

        dispatch({ type: "SET_SUBUNITS", payload: updatedSubUnits });

        dispatch({
          type: "SET_SUCCESS",
          payload: response.data.message || "✅ Sub-Unit added successfully!",
        });

        return true;
      }
    } catch (error) {
      console.error("❌ Error adding sub-unit:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while adding the sub-unit.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
      return false;
    }
  };

  const updateSubUnit = async (subUnitId, updatedData) => {
    if (!userData?.databaseName) return;

    try {
      const response = await api.put(
        `/units/${userData.databaseName}/sub-units/${subUnitId}`,
        updatedData
      );

      const updatedSubUnits = { ...state.subUnits };

      for (let unitId in updatedSubUnits) {
        if (Array.isArray(updatedSubUnits[unitId])) {
          updatedSubUnits[unitId] = updatedSubUnits[unitId].map((subUnit) =>
            subUnit.id === subUnitId ? { ...subUnit, ...updatedData } : subUnit
          );
        }
      }

      dispatch({ type: "SET_SUBUNITS", payload: updatedSubUnits });
      dispatch({
        type: "SET_SUCCESS",
        payload: response.data.message || "✅ Sub-Unit updated successfully!",
      });
    } catch (error) {
      console.error("❌ Error updating sub-unit:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while updating the sub-unit.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const deleteSubUnit = async (subUnitId, unitId) => {
    if (!userData?.databaseName) return;

    try {
      const response = await api.delete(
        `/units/${userData.databaseName}/sub-units/${subUnitId}`
      );

      if (response.status === 200) {
        const updatedSubUnits = { ...state.subUnits };

        // ✅ التحقق مما إذا كانت هناك وحدات فرعية لهذا `unitId` قبل محاولة `.filter()`
        if (Array.isArray(updatedSubUnits[unitId])) {
          updatedSubUnits[unitId] = updatedSubUnits[unitId].filter(
            (subUnit) => subUnit.id !== subUnitId
          );
        }

        dispatch({ type: "SET_SUBUNITS", payload: updatedSubUnits });
        dispatch({
          type: "SET_SUCCESS",
          payload: response.data.message || "✅ Sub-Unit deleted successfully!",
        });
      } else {
        throw new Error(response.data.message || "Unknown error occurred.");
      }
    } catch (error) {
      console.error("❌ Error deleting sub-unit:", error);

      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while deleting the sub-unit.";

      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const importUnits = async (unitsData) => {
    if (!userData?.databaseName || !selectedProperty?.id) return false;

    // ✅ تأكد من أن البيانات غير فارغة قبل إرسالها إلى السيرفر
    const validUnits = unitsData.filter(
      (unit) =>
        unit.unitNumber && unit.floorNumber && unit.officeNumber && unit.size
    );

    if (validUnits.length === 0) {
      dispatch({
        type: "SET_ERROR",
        payload: "❌ No valid units to import. Please check your file.",
      });
      return false;
    }

    try {
      const response = await api.post(
        `/units/${userData.databaseName}/properties/${selectedProperty.id}/import`,
        { units: validUnits }
      );

      if (response.status === 200) {
        dispatch({ type: "SET_UNITS", payload: response.data.units });
        dispatch({
          type: "SET_SUCCESS",
          payload: "✅ Units imported successfully!",
        });
        return true;
      } else {
        throw new Error(response.data.message || "Failed to import units.");
      }
    } catch (error) {
      console.error("❌ Error importing units:", error);
      const errorMessage =
        error.response?.data?.message ||
        "An unexpected error occurred while importing units.";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
      return false;
    }
  };

  return (
    <UnitsContext.Provider
      value={{
        state,
        dispatch,
        fetchUnits,
        addUnit,
        updateUnit,
        addSubUnit,
        updateSubUnit,
        deleteUnit,
        deleteSubUnit,
        fetchSubUnits,
        importUnits,
      }}
    >
      {children}
    </UnitsContext.Provider>
  );
};

export const useUnits = () => {
  const context = useContext(UnitsContext);
  if (!context) {
    throw new Error("useUnits must be used within a UnitsProvider");
  }
  return context;
};
