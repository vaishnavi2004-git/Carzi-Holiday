import React from "react";
import { Outlet } from "react-router-dom";

import {
  AdminAuthProvider,
} from "./auth/AdminAuthContext";

import AdminProtectedRoute from "./auth/AdminProtectedRoute";


// Provides Admin authentication state to all Admin pages
export const AdminAuthRoot = () => {
  return (
    <AdminAuthProvider>
      <Outlet />
    </AdminAuthProvider>
  );
};


// Protects Admin dashboard and all protected Admin pages
export const AdminProtectedLayout = () => {
  return <AdminProtectedRoute />;
};