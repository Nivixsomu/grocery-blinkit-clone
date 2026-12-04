import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiSearch, FiShoppingCart } from "react-icons/fi";

const STATUS_COLORS = {
  pending:         "bg-yellow-100 text-yellow-700 border-yellow-200",
  confirmed:       "bg-blue-100 text-blue-700 border-blue-200",
  picked:          "bg-indigo-100 text-indigo-700 border-indigo-200",
  out_for_delivery:"bg-purple-100 text-purple-700 border-purple-200",
  delivered:       "bg-green-100 text-green-700 border-green-200",
  cancelled:       "bg-red-100 text-red-700 border-red-200",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchAll = useCallback(async () => {
    try {
      const [ordersRes, agentsRes] = await Promise.all([
        API.get("/orders/all"),
        API.get("/admin/delivery-agents"),
      ]);
      setOrders(ordersRes.data);
      setAgents(agentsRes.data.filter((a) => !a.blocked));
    } catch { toast.error("Unable to load orders"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const assignDelivery = async (orderId, agentId) => {
    if (!agentId) return;
    try {
      await API.put(`/orders/assign-delivery/${orderId}`, { deliveryAgentId: agentId });
      toast.success("Delivery agent assigned");
      fetchAll();
    } catch { toast.error("Failed to assign agent"); }
  };

  const filtered = orders.filter((o) =>
    o._id.includes(search) ||
    o.address?.city?.toLowerCase().includes(search.toLowerCase()) ||
    o.address?.phone?.includes(search)
  );

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
        <p className="text-gray-500 text-sm mt-1">{orders.length} total orders</p>
      </div>

      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="form-input pl-9"
          placeholder="Search by ID, city, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map((i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <FiShoppingCart className="text-gray-300 text-5xl mb-3" />
          <h3 className="text-lg font-bold text-gray-600">{search ? "No matching orders" : "No orders yet"}</h3>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => (
            <div key={o._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Order header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-50 bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <p className="font-bold text-gray-800 font-mono text-sm">#{o._id.slice(-8).toUpperCase()}</p>
                  <span className={`badge-status text-xs border ${STATUS_COLORS[o.orderStatus] || "bg-gray-100 text-gray-600"}`}>
                    {o.orderStatus?.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="font-bold text-green-600">₹{o.totalAmount}</p>
              </div>

              <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Customer info */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Delivery Address</p>
                  <p className="text-sm text-gray-700">{o.address?.label || "Home"}</p>
                  <p className="text-xs text-gray-500">{o.address?.street}, {o.address?.city} — {o.address?.pincode}</p>
                  <p className="text-xs text-gray-500">📞 {o.address?.phone}</p>
                </div>

                {/* Items */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Items ({o.items.length})</p>
                  {o.items.slice(0, 3).map((it, i) => (
                    <p key={i} className="text-xs text-gray-600">{it.name} × {it.quantity}</p>
                  ))}
                  {o.items.length > 3 && (
                    <p className="text-xs text-gray-400">+{o.items.length - 3} more</p>
                  )}
                </div>

                {/* Assign delivery */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Delivery Agent</p>
                  {o.assignedDeliveryAgent ? (
                    <div className="text-sm">
                      <p className="font-medium text-gray-700">{o.assignedDeliveryAgent.name}</p>
                      <p className="text-xs text-gray-400">{o.assignedDeliveryAgent.email}</p>
                    </div>
                  ) : (
                    <select
                      className="form-input text-sm py-2"
                      defaultValue=""
                      onChange={(e) => assignDelivery(o._id, e.target.value)}
                    >
                      <option value="" disabled>Assign agent...</option>
                      {agents.map((a) => (
                        <option key={a._id} value={a._id}>{a.name} — {a.phone}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="px-5 py-2 border-t border-gray-50">
                <p className="text-xs text-gray-400">
                  Placed: {new Date(o.createdAt).toLocaleString("en-IN")} ·
                  Payment: <span className={`font-medium ${o.paymentStatus === "paid" ? "text-green-600" : "text-gray-500"}`}>{o.paymentStatus}</span>
                  {o.deliveryOtp && <span className="ml-2">OTP: <strong className="text-purple-600">{o.deliveryOtp}</strong></span>}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
