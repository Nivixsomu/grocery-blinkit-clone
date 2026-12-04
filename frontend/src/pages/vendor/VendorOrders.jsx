import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiShoppingCart } from "react-icons/fi";

const STATUS_COLORS = {
  pending:         "bg-yellow-100 text-yellow-700 border-yellow-200",
  confirmed:       "bg-blue-100 text-blue-700 border-blue-200",
  picked:          "bg-indigo-100 text-indigo-700 border-indigo-200",
  out_for_delivery:"bg-purple-100 text-purple-700 border-purple-200",
  delivered:       "bg-green-100 text-green-700 border-green-200",
  cancelled:       "bg-red-100 text-red-700 border-red-200",
};

export default function VendorOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await API.get("/orders/vendor");
      setOrders(res.data);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1,2,3].map((i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-500 text-sm mt-1">{orders.length} orders for your products</p>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <FiShoppingCart className="text-gray-300 text-5xl mb-3" />
          <h3 className="text-lg font-bold text-gray-600">No orders yet</h3>
          <p className="text-gray-400 text-sm mt-1">Orders for your products will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3 bg-gray-50/50 border-b border-gray-100">
                <p className="font-bold text-gray-800 font-mono text-sm">
                  #{o._id.slice(-8).toUpperCase()}
                </p>
                <span className={`badge-status text-xs border ${STATUS_COLORS[o.orderStatus] || "bg-gray-100 text-gray-600"}`}>
                  {o.orderStatus?.replace(/_/g, " ")}
                </span>
              </div>

              {/* Items */}
              <div className="px-5 py-4">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Your Products in This Order</p>
                <div className="space-y-2">
                  {o.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 bg-green-100 rounded-md flex items-center justify-center text-xs font-bold text-green-700">
                          {item.quantity}
                        </span>
                        <span className="text-gray-700">{item.name}</span>
                      </div>
                      <span className="font-semibold text-gray-800">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 bg-gray-50 flex items-center justify-between">
                <p className="text-xs text-gray-400">
                  {new Date(o.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric", month: "short", year: "numeric"
                  })}
                </p>
                <p className="font-bold text-green-600">₹{o.totalAmount}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
