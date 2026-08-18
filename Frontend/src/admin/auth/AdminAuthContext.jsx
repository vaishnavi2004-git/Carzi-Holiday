import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../config/firebase";

const AdminAuthContext = createContext(null);

const ADMIN_EMAIL = "cabworkpune@gmail.com";

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          setAdminUser(null);
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        const normalizedEmail = user.email?.toLowerCase().trim();

        if (normalizedEmail !== ADMIN_EMAIL) {
          setAdminUser(null);
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        const tokenResult = await user.getIdTokenResult(true);

        const adminClaim =
          tokenResult.claims.admin === true ||
          tokenResult.claims.role === "admin";

        if (!adminClaim) {
          setAdminUser(null);
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        setAdminUser(user);
        setIsAdmin(true);
      } catch (error) {
        console.error("Admin authentication check failed:", error);
        setAdminUser(null);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const logoutAdmin = async () => {
    await auth.signOut();
    setAdminUser(null);
    setIsAdmin(false);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAdmin,
        loading,
        logoutAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error(
      "useAdminAuth must be used inside AdminAuthProvider"
    );
  }

  return context;
};