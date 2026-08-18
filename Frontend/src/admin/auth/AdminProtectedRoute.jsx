import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthContext";

const AdminProtectedRoute = () => {
  const { adminUser, isAdmin, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="h-10 w-10 mx-auto animate-spin rounded-full border-4 border-gray-300 border-t-gray-900" />

          <p className="mt-4 text-sm text-gray-600">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  if (!adminUser || !isAdmin) {
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  return <Outlet />;
};

export default AdminProtectedRoute;