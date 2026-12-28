import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../services/api";

function ProtectedRoute({ children, allowedRoles }) {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);

  const dashboardRoutes = {
    admin: "/admin/dashboard",
    employee: "/employee/dashboard",
    customer: "/customer/dashboard",
  };

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/profile");

        const user = response.data.user;

        if (!user || !user.role) {
          throw new Error("Invalid user profile");
        }

        const role = user.role.toLowerCase();

        if (!dashboardRoutes[role]) {
          throw new Error("Invalid user role");
        }

        // Update latest user information
        localStorage.setItem("user", JSON.stringify(user));

        setUserRole(role);
        setIsAuthorized(true);

      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <h3>Loading...</h3>
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/" replace />;
  }

  // Check allowed role
  if (
    allowedRoles &&
    !allowedRoles.map((role) => role.toLowerCase()).includes(userRole)
  ) {
    return (
      <Navigate
        to={dashboardRoutes[userRole] || "/"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;