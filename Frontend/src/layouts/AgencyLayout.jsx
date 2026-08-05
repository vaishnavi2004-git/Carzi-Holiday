import { Outlet } from "react-router-dom";
import AgencySidebar from "../components/agency/AgencySidebar";

export default function AgencyLayout() {
  return (
    <div className="flex min-h-screen bg-[#FFF7ED]">

      <AgencySidebar />

      <main className="flex-1">
        <Outlet />
      </main>

    </div>
  );
}