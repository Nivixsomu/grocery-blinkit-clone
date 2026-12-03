import { NavLink, useNavigate } from "react-router-dom";
import {
  FiHome, FiPlusCircle, FiBox, FiShoppingCart, FiLogOut, FiShoppingBag
} from "react-icons/fi";

const NAV = [
  { to: "/vendor/dashboard",   icon: FiHome,        label: "Dashboard" },
  { to: "/vendor/add-product", icon: FiPlusCircle,  label: "Add Product" },
  { to: "/vendor/products",    icon: FiBox,         label: "My Products" },
  { to: "/vendor/orders",      icon: FiShoppingCart,label: "Orders" },
];

export default function VendorSidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col fixed top-0 left-0 z-20">
      {/* Logo */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center">
            <FiShoppingBag className="text-white text-lg" />
          </div>
          <div>
            <p className="font-bold text-white leading-tight">GroceryPro</p>
            <p className="text-xs text-green-400 font-medium">Vendor Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-green-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-slate-800">
        <button
          onClick={() => { localStorage.clear(); navigate("/"); }}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-900/30 transition"
        >
          <FiLogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
}
