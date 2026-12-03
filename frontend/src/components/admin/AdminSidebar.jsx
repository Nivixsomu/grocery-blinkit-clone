import { NavLink, useNavigate } from "react-router-dom";
import {
  FiHome, FiPackage, FiUsers, FiShoppingCart, FiTruck,
  FiLogOut, FiShoppingBag, FiGrid
} from "react-icons/fi";

const NAV = [
  { to: "/admin/dashboard",         icon: FiHome,         label: "Dashboard" },
  { to: "/admin/pending-products",  icon: FiPackage,      label: "Pending Products" },
  { to: "/admin/vendors",           icon: FiShoppingBag,  label: "Vendors" },
  { to: "/admin/customers",         icon: FiUsers,        label: "Customers" },
  { to: "/admin/delivery-agents",   icon: FiTruck,        label: "Delivery Agents" },
  { to: "/admin/orders",            icon: FiShoppingCart, label: "Orders" },
];

export default function AdminSidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-100 min-h-screen flex flex-col fixed top-0 left-0 z-20 shadow-sm">
      {/* Logo */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center">
            <FiGrid className="text-white text-lg" />
          </div>
          <div>
            <p className="font-bold text-gray-900 leading-tight">GroceryPro</p>
            <p className="text-xs text-purple-600 font-medium">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-purple-50 text-purple-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
        >
          <FiLogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
}
