import { Outlet } from "react-router-dom";
import MainLayout from "../components/MainLayout";

export default function PublicLayout() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}