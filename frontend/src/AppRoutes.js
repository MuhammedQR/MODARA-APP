import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {
  Register,
  Dashboard,
  Contracts,
  // Profile,
  NotFound,
  Login,
  // Payments,
  // Scheduling,
  // Settings,
} from "./pages";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import Layout from "./components/Layout/Layout";
import VerifyOTP from "./pages/VerifyOTP";
import Tenants from "./pages/Tenants/Tenants";
import Units from "./pages/Units";
import { PropertyProvider } from "./Contexts/PropertyContext";
import Payments from "./pages/Payments";
import { ContractProvider } from "./Contexts/ContractContext";
import { TenantsProvider } from "./Contexts/TenantsContext";
import { UnitsProvider } from "./Contexts/UnitsContext";
import NewContract from "./components/Contract/NewContract";

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* ✅ صفحات عامة لا تحتاج تسجيل دخول */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/newContract" element={<NewContract />} />

        {/* ✅ الصفحات التي تحتاج تسجيل دخول */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              {/* ✅ تفعيل `PropertyProvider` فقط بعد تسجيل الدخول */}
              <PropertyProvider>
                <ContractProvider>
                  <Layout />
                </ContractProvider>
              </PropertyProvider>
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="contracts" element={<Contracts />} />
          <Route
            path="tenants"
            element={
              <TenantsProvider>
                <Tenants />
              </TenantsProvider>
            }
          />
          <Route
            path="unitsAndOffices"
            element={
              <UnitsProvider>
                <Units />
              </UnitsProvider>
            }
          />
          <Route path="payments" element={<Payments />} />
          {/* <Route path="scheduling" element={<Scheduling />} /> */}
          {/* <Route path="settings" element={<Settings />} /> */}
          {/* <Route path="profile" element={<Profile />} /> */}

          {/* ✅ صفحة 404 داخل التطبيق */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* ✅ صفحة 404 خارج التطبيق */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
