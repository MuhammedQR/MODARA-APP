import api from "../apiService";

export const loginUser = async (credentials) => {
  try {
    const response = await api.post("/auth/login", credentials, { withCredentials: true });
    return response.data; // ⬅️ تأكد من إرجاع البيانات الصحيحة
  } catch (error) {
    console.error("Error in loginUser:", error.response?.data); // ⬅️ تتبع الخطأ
    return error.response?.data || { message: "Unknown error occurred" }; // ⬅️ إرجاع الخطأ بدل `throw`
  } 
};


export const registerUser = async (userData) => {
  try {
    const response = await api.post("/auth/register", userData);
    return response.data; // ⬅️ إرجاع البيانات بنجاح
  } catch (error) {
    console.error("Error in registerUser:", error.response?.data); // ⬅️ طباعة الخطأ لمعرفة المشكلة
    return error.response?.data || { message: "Unknown error occurred" }; // ⬅️ إرجاع الخطأ بدلاً من `throw`
  }
};

