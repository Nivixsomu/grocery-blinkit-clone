import { useEffect, useState } from "react";
import API from "../../utils/api";
import { FiUsers, FiShoppingBag, FiPackage, FiTrendingUp, FiClock, FiAlertCircle, FiBox, FiTruck } from "react-icons/fi";

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4`}>
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon className="text-white text-xl" />
      </div>
      <div>
        <p className="text-sm text-gray-500 mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value ?? "—"}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  const STAT_CARDS = [
    { icon: FiUsers,       label: "Total Customers",   value: stats?.totalCustomers,  color: "bg-blue-500",   sub: "Registered users" },
    { icon: FiShoppingBag, label: "Total Vendors",     value: stats?.totalVendors,    color: "bg-indigo-500", sub: `${stats?.pendingVendors ?? 0} pending approval` },
    { icon: FiPackage,     label: "Total Products",    value: stats?.totalProducts,   color: "bg-green-500",  sub: `${stats?.pendingProducts ?? 0} pending review` },
    { icon: FiBox,         label: "Total Orders",      value: stats?.totalOrders,     color: "bg-purple-500", sub: `${stats?.pendingOrders ?? 0} pending` },
    { icon: FiTrendingUp,  label: "Revenue (Delivered)", value: stats?.totalRevenue ? `₹${stats.totalRevenue.toLocaleString("en-IN")}` : "₹0", color: "bg-emerald-500", sub: "From delivered orders" },
    { icon: FiClock,       label: "Pending Vendors",  value: stats?.pendingVendors,  color: "bg-amber-500",  sub: "Awaiting approval" },
    { icon: FiAlertCircle, label: "Pending Products", value: stats?.pendingProducts, color: "bg-orange-500", sub: "Awaiting review" },
    { icon: FiTruck,       label: "Pending Orders",   value: stats?.pendingOrders,   color: "bg-red-500",    sub: "Not yet assigned" },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { href: "/admin/pending-products", emoji: "📦", title: "Review Products", desc: `${stats?.pendingProducts ?? 0} pending approval` },
            { href: "/admin/vendors",          emoji: "🏪", title: "Manage Vendors",  desc: `${stats?.pendingVendors ?? 0} pending approval` },
            { href: "/admin/orders",           emoji: "🛒", title: "Assign Deliveries", desc: `${stats?.pendingOrders ?? 0} orders need agents` },
          ].map((a) => (
            <a
              key={a.title}
              href={a.href}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="text-3xl mb-3">{a.emoji}</div>
              <h3 className="font-bold text-gray-800 group-hover:text-green-600 transition">{a.title}</h3>
              <p className="text-sm text-gray-400 mt-1">{a.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
