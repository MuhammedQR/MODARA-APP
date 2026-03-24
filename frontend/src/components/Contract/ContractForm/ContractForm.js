import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
} from "@mui/material";
import api from "../../../apiService";
import { useProperty } from "../../../Contexts/PropertyContext";
import { useContract } from "../../../Contexts/ContractContext";

const AddContract = ({ onClose }) => {
  const { state, dispatch, fetchContracts } = useContract();
  const { userData, selectedProperty } = useProperty();
  const [units, setUnits] = useState([]);
  const [subUnits, setSubUnits] = useState([]); // ✅ قائمة الوحدات الفرعية

  const [tenants, setTenants] = useState([]);

  const [isBusinessCenter, setIsBusinessCenter] = useState(false); // ✅ التحقق من نوع الوحدة المختارة

  const [contractData, setContractData] = useState({
    tenantId: "",
    unitId: "",
    subUnitId: "",
    floor: "",
    office: "",
    unit: "",
    companyName: "",
    mobileNumber: "",
    email: "",
    startDate: "",
    contractDuration: "",
    endDate: "",
    area: "",
    sqmPrice: "",
    rentalAmount: "",
    installments: "",
    paymentMethod: "",
  });

  useEffect(() => {
    if (!userData?.databaseName || !selectedProperty) return;
    fetchUnits();
    fetchTenants();
  }, [userData, selectedProperty]);

  const fetchUnits = async () => {
    try {
      const response = await api.get(
        `units/${userData.databaseName}/properties/${selectedProperty.id}/units`
      );
      setUnits(response.data || []);
    } catch (error) {
      console.error("❌ Error fetching units:", error);
      dispatch({
        type: "SET_ERROR",
        payload: error.response?.data?.message || "🚨 Failed to fetch units.",
      });
    }
  };

  const fetchSubUnits = async (unitId) => {
    try {
      const response = await api.get(
        `units/${userData.databaseName}/units/${unitId}/sub-units`
      );
      setSubUnits(response.data || []);
      console.log("response.data", response.data);
    } catch (error) {
      console.error("❌ Error fetching sub-units:", error);
      dispatch({
        type: "SET_ERROR",
        payload:
          error.response?.data?.message || "🚨 Failed to fetch sub-units.",
      });
    }
  };

  const fetchTenants = async () => {
    try {
      const response = await api.get(
        `tenants/${userData.databaseName}/tenants`
      );
      setTenants(response.data || []);
    } catch (error) {
      console.error("❌ Error fetching tenants:", error);
      dispatch({
        type: "SET_ERROR",
        payload: error.response?.data?.message || "🚨 Failed to fetch units.",
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setContractData((prev) => {
      const updatedData = { ...prev, [name]: value };

      // ✅ حساب الإيجار تلقائيًا عند تغيير المساحة أو سعر المتر
      if (name === "sqmPrice" || name === "area") {
        const area = Number(updatedData.area);
        const sqmPrice = Number(updatedData.sqmPrice);
        updatedData.rentalAmount =
          area && sqmPrice ? (area * sqmPrice).toFixed(2) : "";
      }

      return updatedData;
    });

    // ✅ تعبئة بيانات المستأجر عند تغييره
    if (name === "tenantId") {
      fillTenantDetails(value);
    }

    // ✅ عند اختيار وحدة رئيسية، جلب رقم الطابق من الوحدة الرئيسية وتحديث باقي الحقول
    if (name === "unitId") {
      const selectedUnit = units.find((unit) => unit.id === Number(value));
      if (selectedUnit) {
        setIsBusinessCenter(selectedUnit.isBusinessCenter);

        // تحديث بيانات العقد بناءً على الوحدة الرئيسية (يتم جلب رقم الطابق من الوحدة الرئيسية)
        setContractData((prev) => ({
          ...prev,
          subUnitId: "",
          floor: selectedUnit.floorNumber || "", // ✅ جلب رقم الطابق من الوحدة الرئيسية
          officeNumber: selectedUnit.officeNumber || "", 
          area: "",
          sqmPrice: "",
          rentalAmount: "",
        }));

        // إذا كانت الوحدة بزنس سنتر، يتم جلب الوحدات الفرعية
        if (selectedUnit.isBusinessCenter) {
          fetchSubUnits(value);
        } else {
          fillUnitDetails(value);
        }
      }
    }

    // ✅ عند اختيار وحدة فرعية لوحدة بزنس سنتر، تعبئة البيانات منها مع الاحتفاظ برقم الطابق من الوحدة الرئيسية
    if (name === "subUnitId" && isBusinessCenter) {
      fillSubUnitDetails(value);
    }

    // ✅ تحديث تاريخ انتهاء العقد عند اختيار مدة أو تاريخ البداية
    if (name === "startDate" && contractData.contractDuration) {
      calculateEndDate(value, contractData.contractDuration);
    }
    if (name === "contractDuration" && contractData.startDate) {
      calculateEndDate(contractData.startDate, value);
    }
  };

  const fillTenantDetails = (tenantId) => {
    const selectedTenant = tenants.find(
      (tenant) => tenant.id === Number(tenantId)
    );
    if (selectedTenant) {
      setContractData((prev) => ({
        ...prev,
        companyName: selectedTenant.companyName || "",
        mobileNumber: selectedTenant.phoneNumber || "",
        email: selectedTenant.email || "",
      }));
    }
  };

  const fillUnitDetails = (unitId) => {
    const selectedUnit = units.find((unit) => unit.id === Number(unitId));
    if (selectedUnit && !selectedUnit.isBusinessCenter) {
      const area = selectedUnit.size || "";
      const sqmPrice = selectedUnit.sqmPrice || "";
      const rentalAmount =
        area && sqmPrice ? (Number(area) * Number(sqmPrice)).toFixed(2) : "";

      setContractData((prev) => ({
        ...prev,
        floor: selectedUnit.floorNumber || "",
        unit: selectedUnit.unitNumber || "",
        area,
        office: selectedUnit.officeNumber,
        sqmPrice,
        rentalAmount,
        unitId,
        paymentMethod: prev.paymentMethod || "Cash",
      }));
    }
  };

  const fillSubUnitDetails = (subUnitId) => {
    const selectedSubUnit = subUnits.find(
      (subUnit) => subUnit.id === Number(subUnitId)
    );
    if (selectedSubUnit) {
      const area = selectedSubUnit.size || "";
      const sqmPrice = selectedSubUnit.sqmPrice || "";
      const rentalAmount =
        area && sqmPrice ? (Number(area) * Number(sqmPrice)).toFixed(2) : "";

      setContractData((prev) => ({
        ...prev,
        floor: prev.floor,
        unit: selectedSubUnit.subUnitNumber || "",
        area,
        sqmPrice,
        rentalAmount,
        office: selectedSubUnit.officeNumber,
        subUnitId,
        paymentMethod: prev.paymentMethod || "Cash",
      }));
    }
  };

  // const fetchAvailableOffices = async (unitId) => {
  //   try {
  //     const response = await api.get(
  //       `units/${userData.databaseName}/units/${unitId}/sub-units`
  //     );
  //     setAvailableOffices(response.data || []); // ✅ تخزين أرقام المكاتب المتاحة
  //   } catch (error) {
  //     console.error("❌ Error fetching available offices:", error);
  //     setErrorMessage("Failed to fetch available offices.");
  //     setSnackbarOpen(true);
  //   }
  // };

  const calculateEndDate = (startDate, duration) => {
    if (!startDate || !duration) return;
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + Number(duration));
    setContractData((prev) => ({
      ...prev,
      endDate: endDate.toISOString().split("T")[0],
    }));
  };

  const handleSubmit = async () => {
    console.log("📤 Sending Contract Data:", contractData);

    const requiredFields = [
      "tenantId",
      "startDate",
      "contractDuration",
      "endDate",
      "rentalAmount",
      "paymentMethod",
    ];

    // if (isBusinessCenter && !contractData.office) {
    //   requiredFields.push("office"); // ✅ إضافة التحقق من حقل المكتب إذا كانت الوحدة بزنس سنتر
    // }

    for (let field of requiredFields) {
      if (!contractData[field]) {
        dispatch({
          type: "SET_ERROR",
          payload: `🚨 Field "${field}" is required!`,
        });

        return;
      }
    }

    try {
      const newContract = {
        tenantId: String(contractData.tenantId).trim(), // ✅ تحويل `tenantId` إلى نص أولًا
        unitId: contractData.unitId,
        subUnitId: contractData.subUnitId,
        floor: contractData.floor,
        office: contractData.office,
        unit: contractData.unit,
        companyName: contractData.companyName.trim(),
        mobileNumber: contractData.mobileNumber.trim(),
        email: contractData.email.trim(),
        startDate: contractData.startDate,
        contractDuration: Number(contractData.contractDuration),
        endDate: contractData.endDate,
        area: Number(contractData.area),
        sqmPrice: Number(contractData.sqmPrice),
        rentalAmount: Number(contractData.rentalAmount),
        installments: Number(contractData.installments),
        paymentMethod: contractData.paymentMethod,
      };

      await api.post(
        `contracts/${userData.databaseName}/contracts`,
        newContract
      );
      fetchContracts();

      dispatch({
        type: "SET_SUCCESS",
        payload: "✅ Contract added successfully!",
      });

      setContractData({
        // ✅ إعادة تعيين النموذج بعد الإضافة
        tenantId: "",
        unitId: "",
        subUnitId: "",
        floor: "",
        office: "",
        unit: "",
        companyName: "",
        mobileNumber: "",
        email: "",
        startDate: "",
        contractDuration: "",
        endDate: "",
        area: "",
        sqmPrice: "",
        rentalAmount: "",
        installments: "",
        paymentMethod: "",
      });
      setTimeout(() => {
        onClose();
        // setSnackbarOpen(false);
      }, 1000);
    } catch (error) {
      console.error(
        "❌ Error creating contract:",
        error.response?.data || error.message
      );
      dispatch({
        type: "SET_ERROR",
        payload: error.response?.data?.message || "Failed to create contract.",
      });
    }
  };
  useEffect(() => {
    console.log("Updated subUnits:", subUnits); // ✅ طباعة الوحدات الفرعية عند تحديثها
  }, [subUnits]);

  return (
    <Dialog
      open={state.addDialogOpen}
      onClose={() => dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>➕ Add Contract</DialogTitle>
      <DialogContent>
        <FormControl fullWidth margin="dense">
          <InputLabel>Tenant</InputLabel>
          <Select
            name="tenantId"
            value={contractData.tenantId}
            onChange={handleChange}
          >
            {tenants.map((tenant) => (
              <MenuItem key={tenant.id} value={tenant.id}>
                {tenant.companyName} ({tenant.firstName} {tenant.lastName})
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          fullWidth
          margin="dense"
          label="Company Name"
          name="companyName"
          value={contractData.companyName}
          disabled
        />
        <TextField
          fullWidth
          margin="dense"
          label="Mobile Number"
          name="mobileNumber"
          value={contractData.mobileNumber}
          disabled
        />
        <TextField
          fullWidth
          margin="dense"
          label="Email"
          name="email"
          value={contractData.email}
          disabled
        />

        <FormControl fullWidth margin="dense">
          <InputLabel>Unit</InputLabel>
          <Select
            name="unitId"
            value={contractData.unitId}
            onChange={handleChange}
          >
            {units.map((unit) => (
              <MenuItem key={unit.id} value={unit.id}>
                {unit.unitNumber} -
                {unit.isBusinessCenter ? "Business Center" : "Standard"}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {isBusinessCenter && subUnits.length > 0 && (
          <FormControl fullWidth margin="dense">
            <InputLabel>Sub Units</InputLabel>
            <Select
              name="subUnitId"
              value={contractData.subUnitId}
              onChange={handleChange}
            >
              {subUnits.map((subUnit) => (
                <MenuItem key={subUnit.id} value={subUnit.id}>
                  {subUnit.subUnitNumber}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        <TextField
          fullWidth
          margin="dense"
          label="Floor"
          name="floor"
          value={contractData.floor}
          disabled
        />
        <TextField
          fullWidth
          margin="dense"
          label="office Number"
          name="office"
          value={contractData.floor}
          disabled
        />

        <TextField
          fullWidth
          margin="dense"
          label="Area (m²)"
          name="area"
          value={contractData.area}
          disabled
        />
        <TextField
          fullWidth
          margin="dense"
          label="SQM Price"
          name="sqmPrice"
          value={contractData.sqmPrice}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          margin="dense"
          label="rentalAmount"
          name="rentalAmount"
          value={contractData.rentalAmount}
          disabled
        />

        <TextField
          fullWidth
          margin="dense"
          type="date"
          label="Start Date"
          name="startDate"
          InputLabelProps={{ shrink: true }}
          value={contractData.startDate}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          margin="dense"
          label="Contract Duration (Months)"
          name="contractDuration"
          type="number"
          value={contractData.contractDuration}
          onChange={handleChange}
        />
        <TextField
          fullWidth
          margin="dense"
          type="date"
          label="End Date"
          name="endDate"
          InputLabelProps={{ shrink: true }}
          value={contractData.endDate}
          disabled
        />
        <FormControl fullWidth margin="dense">
          <InputLabel>Payment Method</InputLabel>
          <Select
            name="paymentMethod"
            value={contractData.paymentMethod}
            onChange={handleChange}
          >
            <MenuItem value="Cash">Cash</MenuItem>
            <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
            <MenuItem value="Credit Card">Credit Card</MenuItem>
            <MenuItem value="Installments">Installments</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
      <Button onClick={() => dispatch({ type: "TOGGLE_ADD_DIALOG", payload: false })} color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSubmit} color="primary">
          Add
        </Button>
      </DialogActions>
      {/* ✅ Snackbar لعرض الأخطاء */}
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
    </Dialog>
  );
};

export default AddContract;
