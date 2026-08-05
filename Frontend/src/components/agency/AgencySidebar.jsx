import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import { logoutAgency } from "../../services/agencyAuthService";

export default function AgencySidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutAgency();
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  const menuClass = ({ isActive }) =>
    `flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-medium ${
      isActive
        ? "bg-orange-500 text-white shadow-md"
        : "text-stone-600 hover:bg-orange-100 hover:text-orange-600"
    }`;

  return (
    <aside className="w-[280px] min-h-screen bg-[#FFF8F0] border-r border-orange-200 flex flex-col px-6 py-8">

      {/* Logo */}
      <div className="mb-10">

        <h1 className="text-3xl font-extrabold tracking-tight text-orange-600">
          CabRoute
        </h1>

        <p className="text-sm text-stone-500 mt-1">
          Agency Portal
        </p>

      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2">

        <NavLink
          to="/agency/dashboard"
          className={menuClass}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/agency/packages"
          className={menuClass}
        >
          <Package size={20} />
          <span>Holiday Packages</span>
        </NavLink>

        <NavLink
          to="/agency/profile"
          className={menuClass}
        >
          <User size={20} />
          <span>Profile</span>
        </NavLink>

        <NavLink
          to="/agency/settings"
          className={menuClass}
        >
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>

      </nav>

      {/* Bottom */}
      <div className="mt-auto pt-8 border-t border-orange-200">

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 border border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white transition-all duration-300 rounded-2xl py-3 font-semibold"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

    </aside>
  );
}