import React from "react";
import { LayoutDashboard, Package, LogOut } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAdminAuth } from "../auth/AdminAuthContext";

export default function AdminLayout() {
  const { adminUser, logout } = useAdminAuth();

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="hidden md:flex w-64 bg-slate-950 text-black flex-col">
        <div className="px-6 py-6 border-b border-white/10">
          <div className="text-xl font-bold">CabRoute</div>
          <div className="text-xs text-slate-400 mt-1">Administration</div>
        </div>

        <nav className="p-4 space-y-2 flex-1">
          <NavLink to="/admin" end className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${isActive ? "bg-orange-500" : "hover:bg-white/10"}`}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/admin/holiday-packages" className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${isActive ? "bg-orange-500" : "hover:bg-white/10"}`}>
            <Package size={18} /> Holiday Packages
          </NavLink>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="text-xs text-slate-400 truncate mb-3">{adminUser?.email}</div>
          <button onClick={logout} className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
