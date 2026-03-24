// ✅ كائن يمثل عقدًا فارغًا لمنع ملء البيانات تلقائيًا في نموذج الإضافة
export const emptyContract = {
  id: "",
  floor: "",
  office: "",  // ✅ إعادة ضبط المكتب ليكون فارغًا
  unit: "",    // ✅ إعادة ضبط الوحدة لتكون فارغة
  companyName: "",
  tenantId: "",
  startDate: new Date().toISOString().split('T')[0],  // ✅ تعيين تاريخ بدء العقد إلى اليوم
  endDate: "",    // ✅ بدء تاريخ الانتهاء كقيمة فارغة
  status: "",
  area: "",
  sqmPrice: "",
  rentalValue: "",
  numberOfInstallments: "",
  installments: [{ date: new Date().toISOString().split('T')[0], value: "" }], // ✅ تعيين تاريخ الدفعه الأولى لليوم
  notes: "",
};

// ✅ الحالة الأولية للتطبيق
export const initialState = {
  contracts: [],
  selectedContract: emptyContract,
  isEditing: false,
  openForm: false,
};

// ✅ الـ Reducer لإدارة العقود
export const ContractReducer = (state, action) => {
  switch (action.type) {
      case "SET_CONTRACTS":
          return { ...state, contracts: action.payload };

      case "OPEN_ADD_FORM":
          return { 
              ...state, 
              selectedContract: { ...emptyContract, installments: [] }, // ✅ التأكد من أن الدفعات فارغة
              isEditing: false, 
              openForm: true 
          };

      case "OPEN_EDIT_FORM":
          return { 
              ...state, 
              selectedContract: { 
                  ...action.payload, 
                  installments: action.payload.installments || [], 
              }, 
              isEditing: true, 
              openForm: true 
          };

      case "CLOSE_FORM":
          return { 
              ...state, 
              selectedContract: { 
                  ...emptyContract, 
                  unit: "", // ✅ إعادة ضبط الوحدة عند الإغلاق
                  office: "", // ✅ إعادة ضبط المكتب عند الإغلاق
                  installments: [] 
              }, 
              isEditing: false, 
              openForm: false 
          };

      case "SAVE_CONTRACT":
          const updatedContracts = state.isEditing
              ? state.contracts.map(contract =>
                  contract.id === action.payload.id ? action.payload : contract
              )
              : [...state.contracts, action.payload];

          return { 
              ...state, 
              contracts: updatedContracts, 
              openForm: false, 
              selectedContract: { 
                  ...emptyContract, 
                  unit: "", // ✅ إعادة ضبط الوحدة بعد الحفظ
                  office: "", // ✅ إعادة ضبط المكتب بعد الحفظ
                  installments: [] 
              }, 
              isEditing: false 
          };

      case "DELETE_CONTRACT":
          return {
              ...state,
              contracts: state.contracts.filter(contract => contract.id !== action.payload),
          };

      default:
          return state;
  }
};
