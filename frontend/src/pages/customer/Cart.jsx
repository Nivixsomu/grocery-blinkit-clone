import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPlus, FiMinus, FiTrash2, FiShoppingBag } from "react-icons/fi";
import { useLanguage } from "../../context/LanguageContext";
import BottomNav from "../../components/BottomNav";

function StatusBadge({ status }) {
  const colors = {
    pending:         "bg-yellow-100 text-yellow-700",
    confirmed:       "bg-blue-100 text-blue-700",
    picked:          "bg-indigo-100 text-indigo-700",
    out_for_delivery:"bg-purple-100 text-purple-700",
    delivered:       "bg-green-100 text-green-700",
    cancelled:       "bg-red-100 text-red-700",
  };
  return (
    <span className={`badge-status ${colors[status] || "bg-gray-100 text-gray-600"}`}>
      {status?.replace(/_/g, " ")}
    </span>
  );
}

export default function Cart() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  const fetchCart = useCallback(async () => {
    try {
      const res = await API.get("/cart");
      setCart(res.data);
    } catch {
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const validItems = cart?.items?.filter((i) => i.product !== null) || [];

  const updateQty = async (productId, change, currentQty) => {
    if (currentQty === 1 && change === -1) {
      // Remove item entirely
      setUpdating((u) => ({ ...u, [productId]: true }));
      try {
        await API.post("/cart/remove", { productId });
        await fetchCart();
      } catch { toast.error("Failed to update cart"); }
      finally { setUpdating((u) => ({ ...u, [productId]: false })); }
      return;
    }

    setUpdating((u) => ({ ...u, [productId]: true }));
    try {
      if (change > 0) {
        await API.post("/cart/add", { productId, quantity: 1 });
      } else {
        await API.post("/cart/remove", { productId });
      }
      await fetchCart();
    } catch { toast.error("Failed to update cart"); }
    finally { setUpdating((u) => ({ ...u, [productId]: false })); }
  };

  const totalItems = validItems.reduce((s, i) => s + i.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto space-y-4 mt-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-4 flex gap-4">
              <div className="skeleton w-20 h-20 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
                <div className="skeleton h-8 w-24 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!cart || validItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-8">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <FiShoppingBag className="text-green-500 text-4xl" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.emptyCart}</h2>
        <p className="text-gray-500 mb-6">{t.addProductsToStart}</p>
        <button
          onClick={() => navigate("/customer/home")}
          className="btn-primary px-8 py-3"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-gray-100 transition"
          >
            <FiArrowLeft />
          </button>
          <h1 className="text-xl font-bold text-gray-900">{t.myCart}</h1>
          <span className="ml-auto text-sm text-gray-500">{totalItems} {totalItems === 1 ? t.item : t.items}</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-4 space-y-3">
        {validItems.map((item) => {
          const pid = item.product._id;
          const isUpdating = updating[pid];
          return (
            <div key={item._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
              <img
                src={item.product.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80"}
                alt={item.product.name}
                className="w-20 h-20 object-contain rounded-xl bg-gray-50 flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80";
                }}
                loading="lazy"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 text-sm leading-tight">{item.product.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{item.product.category}</p>
                <p className="text-green-600 font-bold mt-1">₹{item.priceAtPurchase * item.quantity}</p>
                <p className="text-xs text-gray-400">₹{item.priceAtPurchase} each</p>
              </div>
              <div className={`flex items-center gap-2 ${isUpdating ? "opacity-50 pointer-events-none" : ""}`}>
                <button
                  onClick={() => updateQty(pid, -1, item.quantity)}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
                    item.quantity === 1
                      ? "bg-red-50 text-red-500 hover:bg-red-100"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {item.quantity === 1 ? <FiTrash2 size={14} /> : <FiMinus size={14} />}
                </button>
                <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                <button
                  onClick={() => updateQty(pid, 1, item.quantity)}
                  className="w-8 h-8 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition"
                >
                  <FiPlus size={14} />
                </button>
              </div>
            </div>
          );
        })}

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mt-4">
          <h3 className="font-bold text-gray-900 mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({totalItems} items)</span>
              <span>₹{cart.totalAmount}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery</span>
              <span className="text-green-600 font-medium">FREE</span>
            </div>
            <div className="border-t border-gray-100 pt-2 mt-2 flex justify-between font-bold text-gray-900 text-base">
              <span>{t.total}</span>
              <span>₹{cart.totalAmount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Checkout Bar */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 z-40">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div>
            <p className="text-xs text-gray-500">{totalItems} {t.items}</p>
            <p className="font-bold text-lg text-gray-900">₹{cart.totalAmount}</p>
          </div>
          <button
            onClick={() => navigate("/customer/checkout")}
            className="btn-primary flex-1 py-3 text-base"
          >
            Proceed to Checkout →
          </button>
        </div>
      </div>

      <BottomNav cartCount={totalItems} />
    </div>
  );
}
