import React, { createContext, useContext, useReducer, useEffect } from "react";
import api from "../apiService"; // تأكد من المسار الصحيح
import { useProperty } from "./PropertyContext";

const ContractContext = createContext();

const initialState = {
  contracts: [],
  selectedContract: null,
  loading: false,
  errorMessage: "",
  successMessage: "",
  snackbarOpen: false,
  editDialogOpen: false,
  addDialogOpen: false, // ✅ إضافة حالة جديدة لنافذة إضافة العقد
  detailsOpen: false,
};

const contractReducer = (state, action) => {
  switch (action.type) {
    case "SET_CONTRACTS":
      return { ...state, contracts: action.payload, loading: false };
      case "SET_SELECTED_CONTRACT":
        return { ...state, selectedContract: action.payload };
      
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
    case "SET_DATABASE_PROPERTY":
      return {
        ...state,
        databaseName: action.payload.databaseName,
        propertyId: action.payload.propertyId,
      };
    default:
      return state;
  }
};

export const ContractProvider = ({ children }) => {
  const [state, dispatch] = useReducer(contractReducer, initialState);
  const { userData, selectedProperty } = useProperty();

  const fetchContracts = async () => {
    if (!userData?.databaseName || !selectedProperty?.id) return;

    dispatch({ type: "SET_LOADING", payload: true });

    try {
      const response = await api.get(
        `contracts/${userData.databaseName}/contracts?propertyId=${selectedProperty.id}`
      );

      console.log("✅ Contracts fetched:", response.data);

      dispatch({ type: "SET_CONTRACTS", payload: response.data || [] });
    } catch (error) {
      console.error(
        "❌ Fetch contracts error:",
        error.response?.data || error.message
      );
      dispatch({
        type: "SET_ERROR",
        payload: "🚨 Failed to load contracts. Please try again later.",
      });
    }
  };

  // 📌 تحميل العقود تلقائيًا عند تغيير databaseName أو propertyId
  useEffect(() => {
    const loadContracts = async () => {
      try {
        await fetchContracts();
      } catch (error) {
        dispatch({
          type: "SET_ERROR",
          payload: "🚨 An unexpected error occurred while loading contracts.",
        });
      }
    };

    if (userData?.databaseName && selectedProperty?.id) {
      loadContracts();
    }
  }, [userData?.databaseName, selectedProperty?.id]);

  // 📌 دالة لضبط databaseName و propertyId
  const setDatabaseAndProperty = (databaseName, propertyId) => {
    dispatch({
      type: "SET_DATABASE_PROPERTY",
      payload: { databaseName, propertyId },
    });
  };

  return (
    <ContractContext.Provider
      value={{ state, dispatch, fetchContracts, setDatabaseAndProperty }}
    >
      {children}
    </ContractContext.Provider>
  );
};

export const useContract = () => {
  const context = useContext(ContractContext);
  if (!context) {
    throw new Error("useContract must be used within a ContractProvider");
  }
  return context;
};
