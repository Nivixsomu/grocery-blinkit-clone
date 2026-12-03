import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../utils/api";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  FiBox, FiClock, FiCheckCircle, FiTrendingUp, FiAlertTriangle,
  FiPlusCircle, FiPackage, FiShoppingCart,
} from "react-icons/fi";

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className={`rounded-2xl p-5 ${color} flex items-center gap-4`}>
      <div className="w-12 h-12 bg-white/60 rounded-xl flex items-center justify-center">
        <Icon className="text-xl" />
      </div>
      <div>
        <p className="text-sm opacity-80 font-medium">{label}</p>
        <p className="text-2xl font-bold">{value ?? "—"}</p>
      </div>
    </div>
  );
}

export default function VendorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/vendor/stats")
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Build a rough 7-day chart from actual revenue data if available
  const chartData = [
    { name: "Mon", orders: 0, revenue: 0 },
    { name: "Tue", orders: 0, revenue: 0 },
    { name: "Wed", orders: 0, revenue: 0 },
    { name: "Thu", orders: 0, revenue: 0 },
    { name: "Fri", orders: 0, revenue: 0 },
    { name: "Sat", orders: 0, revenue: 0 },
    { name: "Sun", orders: 0, revenue: 0 },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
    );
  }

  const STAT_CARDS = [
    { icon: FiBox,          label: "Total Products",    value: stats?.totalProducts,    color: "bg-blue-100 text-blue-800" },
    { icon: FiCheckCircle,  label: "Approved Products", value: stats?.approvedProducts, color: "bg-green-100 text-green-800" },
    { icon: FiClock,        label: "Pending Approval",  value: stats?.pendingProducts,  color: "bg-amber-100 text-amber-800" },
    { icon: FiAlertTriangle,label: "Out of Stock",      value: stats?.outOfStock,       color: "bg-red-100 text-red-800" },
    { icon: FiShoppingCart, label: "Total Orders",      value: stats?.totalOrders,      color: "bg-purple-100 text-purple-800" },
    { icon: FiTrendingUp,   label: "Total Revenue",     value: `₹${(stats?.revenue || 0).toLocaleString("en-IN")}`, color: "bg-emerald-100 text-emerald-800" },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here's your store overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Chart Placeholder — note: daily data not in API, showing totals */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Weekly Overview</h2>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">
            Total Revenue: ₹{(stats?.revenue || 0).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="h-60">
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line dataKey="orders" stroke="#22c55e" strokeWidth={2.5} dot={false} />
              <Line dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-gray-400 mt-2">Daily breakdown data not yet available from backend.</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: "/vendor/add-product", icon: FiPlusCircle, title: "Add Product",   color: "bg-green-600 hover:bg-green-700 text-white" },
          { to: "/vendor/products",    icon: FiPackage,    title: "My Products",   color: "bg-white hover:bg-gray-50 text-gray-800 border border-gray-100" },
          { to: "/vendor/orders",      icon: FiShoppingCart, title: "View Orders", color: "bg-white hover:bg-gray-50 text-gray-800 border border-gray-100" },
        ].map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className={`${a.color} rounded-2xl p-5 flex items-center gap-3 shadow-sm transition-all hover:-translate-y-0.5 duration-200`}
          >
            <a.icon size={22} />
            <span className="font-bold">{a.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
