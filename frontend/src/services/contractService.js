import api from "../apiService";
import axios from "axios";



// ✅ إضافة عقد جديد
export const addContract = async (contractData) => {
  try {
    const response = await axios.post(`${api}/add`, contractData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Error adding contract");
  }
};

// ✅ جلب جميع العقود
export const getAllContracts = async () => {
  try {
    const response = await axios.get(`${api}/all`);
    return response.data.contracts;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Error fetching contracts");
  }
};

// ✅ حذف عقد
export const deleteContract = async (id) => {
  try {
    const response = await axios.delete(`${api}/delete/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Error deleting contract");
  }
};

// ✅ تعديل عقد
export const updateContract = async (id, updatedData) => {
  try {
    const response = await axios.put(`${api}/update/${id}`, updatedData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Error updating contract");
  }
};
