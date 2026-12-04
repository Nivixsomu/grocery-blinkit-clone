import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-6 lg:p-8 min-h-screen overflow-x-auto">
        <Outlet />
      </main>
    </div>
  );
}
