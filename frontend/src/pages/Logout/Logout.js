import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    Cookies.remove("authToken");
    navigate("/login");
  }, [navigate]);

  return <div>Logging out...</div>;
};

export default Logout;
