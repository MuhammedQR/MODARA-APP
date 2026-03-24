import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import API_URL from "../../config"

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await axios.get(`${API_URL}/auth/verify`, {
          withCredentials: true, // يرسل الكوكيز
        });
        if (response.status === 200) {
          setIsAuthenticated(true);
        } 
      } catch (error) {
        setIsAuthenticated(false);
      }
    };

    checkSession();
  }, []);

  if (isAuthenticated === null) {
    return <div>Loading...</div>; // يمكن استبدالها بمؤشر تحميل
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;
