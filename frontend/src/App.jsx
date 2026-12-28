import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// CRM Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";

import Leads from "./pages/Leads";
import Customer from "./pages/Customer";
import Followups from "./pages/Followups";
import Employee from "./pages/Employee";
import Reports from "./pages/Reports";
import Configuration from "./pages/Configuration";
import Queries from "./pages/Queries";

import ProtectedRoute from "./components/ProtectedRoute";

// Public Website Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Network from "./pages/Network";
import Contact from "./pages/Contact";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC WEBSITE */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/network" element={<Network />} />
        <Route path="/contact" element={<Contact />} />

        {/* LOGIN & REGISTER */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* EMPLOYEE DASHBOARD */}
        <Route
          path="/employee/dashboard"
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        {/* CUSTOMER DASHBOARD */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN + EMPLOYEE LEADS */}
        <Route
          path="/leads"
          element={
            <ProtectedRoute allowedRoles={["admin", "employee"]}>
              <Leads />
            </ProtectedRoute>
          }
        />

        {/* ADMIN + EMPLOYEE CUSTOMERS */}
        <Route
          path="/customers"
          element={
            <ProtectedRoute allowedRoles={["admin", "employee"]}>
              <Customer />
            </ProtectedRoute>
          }
        />

        {/* ADMIN ONLY EMPLOYEES */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Employee />
            </ProtectedRoute>
          }
        />

        {/* ADMIN ONLY REPORTS */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* ADMIN ONLY CONFIGURATION */}
        <Route
          path="/configuration"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Configuration />
            </ProtectedRoute>
          }
        />

        {/* ADMIN ONLY QUERIES */}
        <Route
          path="/queries"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Queries />
            </ProtectedRoute>
          }
        />

        {/* ADMIN + EMPLOYEE FOLLOWUPS */}
        <Route
          path="/followups"
          element={
            <ProtectedRoute allowedRoles={["admin", "employee"]}>
              <Followups />
            </ProtectedRoute>
          }
        />

        {/* OLD DASHBOARD REDIRECT */}
        <Route
          path="/dashboard"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* INVALID URL */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;