import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { useNavigate } from "react-router-dom";
import { FiPackage, FiArrowLeft, FiClock, FiCheckCircle, FiXCircle, FiTruck } from "react-icons/fi";
import { useLanguage } from "../../context/LanguageContext";

const STATUS_CONFIG = {
  pending:          { icon: FiClock,       color: "text-yellow-600 bg-yellow-50 border-yellow-200", label: "Pending" },
  confirmed:        { icon: FiCheckCircle, color: "text-blue-600 bg-blue-50 border-blue-200",       label: "Confirmed" },
  picked:           { icon: FiPackage,     color: "text-indigo-600 bg-indigo-50 border-indigo-200", label: "Picked" },
  out_for_delivery: { icon: FiTruck,       color: "text-purple-600 bg-purple-50 border-purple-200", label: "Out for Delivery" },
  delivered:        { icon: FiCheckCircle, color: "text-green-600 bg-green-50 border-green-200",    label: "Delivered" },
  cancelled:        { icon: FiXCircle,     color: "text-red-600 bg-red-50 border-red-200",          label: "Cancelled" },
};

function OrderStatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { icon: FiClock, color: "text-gray-600 bg-gray-50 border-gray-200", label: status };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cfg.color}`}>
      <Icon size={12} />
      {cfg.label}
    </span>
  );
}

export default function MyOrders() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await API.get("/orders/my-orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Error loading orders:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 transition">
            <FiArrowLeft />
          </button>
          <h1 className="text-xl font-bold text-gray-900">{t.myOrders}</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-4 space-y-4">
        {loading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 space-y-3">
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
              <div className="skeleton h-20 w-full rounded-xl" />
            </div>
          ))
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FiPackage className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">{t.noOrders}</h3>
            <p className="text-gray-400 mb-6">Start shopping to see your orders here</p>
            <button
              onClick={() => navigate("/customer/home")}
              className="btn-primary px-8 py-2.5"
            >
              {t.browseProducts}
            </button>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-fadeIn">
              {/* Order header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{t.orderId}</p>
                  <p className="font-bold text-gray-800 font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                </div>
                <OrderStatusBadge status={order.orderStatus} />
              </div>

              {/* Items */}
              <div className="px-5 py-3 space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-gray-100 rounded-md flex items-center justify-center text-xs font-bold text-gray-500">
                        {item.quantity}
                      </span>
                      <span className="text-gray-700">{item.name}</span>
                    </div>
                    <span className="font-semibold text-gray-800">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 bg-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Payment:{" "}
                    <span className={`font-medium ${order.paymentStatus === "paid" ? "text-green-600" : "text-gray-600"}`}>
                      {order.paymentStatus}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Total</p>
                  <p className="font-bold text-gray-900 text-base">₹{order.totalAmount}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
