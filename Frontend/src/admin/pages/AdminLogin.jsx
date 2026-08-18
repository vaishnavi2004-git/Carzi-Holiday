import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import {
  Loader2,
  Lock,
  Mail,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import { auth } from "../../config/firebase";
import { useNotification } from "../../context/NotificationContext";

const ADMIN_EMAIL = "cabworkpune@gmail.com";

function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addNotification } = useNotification();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      addNotification(
        "Please enter your email and password.",
        "error"
      );
      return;
    }

    if (normalizedEmail !== ADMIN_EMAIL) {
      addNotification(
        "Admin access is not authorized.",
        "error"
      );
      return;
    }

    try {
      setIsLoading(true);

      const credential = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );

      const user = credential.user;

      const idTokenResult = await user.getIdTokenResult(true);

      const isAdmin =
        idTokenResult.claims.admin === true ||
        idTokenResult.claims.role === "admin";

      if (!isAdmin) {
        await auth.signOut();

        addNotification(
          "This account does not have Admin privileges.",
          "error"
        );

        return;
      }

      addNotification(
        "Admin login successful.",
        "success"
      );

      const from = location.state?.from;

      navigate(
        typeof from === "string" &&
          from.startsWith("/admin")
          ? from
          : "/admin",
        { replace: true }
      );
    } catch (error) {
      console.error("Admin login error:", error);

      let message = "Admin login failed.";

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        message = "Invalid Admin email or password.";
      } else if (
        error.code === "auth/too-many-requests"
      ) {
        message =
          "Too many login attempts. Please wait and try again later.";
      } else if (
        error.code === "auth/network-request-failed"
      ) {
        message =
          "Network error. Please check your internet connection.";
      }

      addNotification(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">

      <div className="w-full max-w-md">

        {/* Login Card */}
        <div className="overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-lg">

          {/* Header */}
          <div className="bg-slate-950 px-6 py-9 text-center">

            {/* Logo/Icon */}
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500 shadow-lg shadow-orange-500/20">
              <ShieldCheck
                className="h-8 w-8 text-white"
                strokeWidth={2}
              />
            </div>

            <p className="text-sm font-semibold tracking-wide text-orange-500">
              CARZI HOLIDAYS
            </p>

            <h1 className="mt-1 text-2xl font-bold text-white">
              Administration
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Secure access to your control panel
            </p>

          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="px-6 py-8"
          >

            {/* Email */}
            <div className="mb-5">

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Admin Email
              </label>

              <div className="relative">

                <Mail
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="Enter admin email"
                  autoComplete="username"
                  disabled={isLoading}
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                />

              </div>
            </div>

            {/* Password */}
            <div className="mb-6">

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">

                <Lock
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  disabled={isLoading}
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                />

              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >

              {isLoading ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  Sign In as Admin
                </>
              )}

            </button>

            {/* Back */}
            <button
              type="button"
              onClick={() => navigate("/login")}
              disabled={isLoading}
              className="mt-5 flex w-full items-center justify-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-orange-600"
            >
              <ArrowLeft size={16} />
              Back to main login
            </button>

          </form>
        </div>

        {/* Footer */}
        <div className="mt-5 text-center">
          <p className="text-xs text-slate-400">
            Authorized personnel only
          </p>
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;