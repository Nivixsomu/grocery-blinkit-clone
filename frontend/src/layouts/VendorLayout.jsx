import { Outlet } from "react-router-dom";
import VendorSidebar from "../components/vendor/VendorSidebar";

export default function VendorLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <VendorSidebar />
      <main className="ml-64 flex-1 p-6 lg:p-8 overflow-x-auto">
        <Outlet />
      </main>
    </div>
  );
}
