import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiMapPin, FiPlus, FiCreditCard, FiTruck, FiCheck } from "react-icons/fi";
import { useLanguage } from "../../context/LanguageContext";

export default function Checkout() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newAddress, setNewAddress] = useState({
    street: "", city: "", pincode: "", phone: "", label: "",
  });

  const fetchCart = useCallback(async () => {
    try {
      const res = await API.get("/cart");
      setCart(res.data);
    } catch { toast.error("Failed to load cart"); }
  }, []);

  const fetchAddresses = useCallback(async () => {
    try {
      const res = await API.get("/address");
      setAddresses(res.data);
      if (res.data.length > 0) setSelectedAddress(res.data[0]._id);
    } catch {}
  }, []);

  useEffect(() => { fetchCart(); fetchAddresses(); }, [fetchCart, fetchAddresses]);

  const validItems = cart?.items?.filter((i) => i.product !== null) || [];

  const addAddress = async () => {
    const { street, city, pincode, phone } = newAddress;
    if (!street || !city || !pincode || !phone) {
      toast.error("Please fill all address fields");
      return;
    }
    try {
      const res = await API.post("/address/add", newAddress);
      toast.success("Address added!");
      setSelectedAddress(res.data.address?._id || res.data._id);
      setShowAddForm(false);
      setNewAddress({ street: "", city: "", pincode: "", phone: "", label: "" });
      fetchAddresses();
    } catch { toast.error("Error adding address"); }
  };

  const placeOrder = async () => {
    if (!selectedAddress) { toast.error(t.selectAddress); return; }
    setLoading(true);
    try {
      const res = await API.post("/orders/place", { addressId: selectedAddress, paymentMethod: "cod" });
      toast.success("Order placed successfully!");
      navigate(`/customer/success?orderId=${res.data.order?._id || ""}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "❌ Sorry, we do not deliver to this area yet");
    } finally { setLoading(false); }
  };

  const payWithStripe = async () => {
    if (!selectedAddress) { toast.error(t.selectAddress); return; }
    setLoading(true);
    try {
      const orderRes = await API.post("/orders/place", { addressId: selectedAddress, paymentMethod: "stripe" });
      const stripeRes = await API.post("/stripe/create-session", { orderId: orderRes.data.order._id });
      window.location.href = stripeRes.data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || "Stripe payment failed");
      navigate("/customer/order-failed");
    } finally { setLoading(false); }
  };

  if (!cart) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="skeleton w-full max-w-md h-64 rounded-2xl" />
      </div>
    );
  }

  if (validItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-5">Add products to place an order</p>
        <button onClick={() => navigate("/customer/home")} className="btn-primary px-8">Shop Now</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 transition">
            <FiArrowLeft />
          </button>
          <h1 className="text-xl font-bold text-gray-900">{t.checkout_title}</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 mt-4 grid grid-cols-1 md:grid-cols-5 gap-4">

        {/* LEFT: Address & Payment */}
        <div className="md:col-span-3 space-y-4">

          {/* Delivery Address */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <FiMapPin className="text-green-600" /> {t.deliveryAddress}
              </h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1"
              >
                <FiPlus size={14} /> Add new
              </button>
            </div>

            <div className="space-y-2">
              {addresses.map((addr) => (
                <label
                  key={addr._id}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    selectedAddress === addr._id
                      ? "border-green-500 bg-green-50"
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    className="mt-0.5 accent-green-600"
                    checked={selectedAddress === addr._id}
                    onChange={() => setSelectedAddress(addr._id)}
                  />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-gray-800">
                      {addr.label || "Home"}{" "}
                      {selectedAddress === addr._id && (
                        <span className="text-green-600 text-xs">(Selected)</span>
                      )}
                    </p>
                    <p className="text-gray-500">{addr.street}, {addr.city} - {addr.pincode}</p>
                    <p className="text-gray-500">📞 {addr.phone}</p>
                  </div>
                  {selectedAddress === addr._id && (
                    <FiCheck className="text-green-600 mt-0.5 flex-shrink-0" />
                  )}
                </label>
              ))}

              {addresses.length === 0 && !showAddForm && (
                <p className="text-sm text-gray-400 text-center py-4">
                  No saved addresses. Add one below.
                </p>
              )}
            </div>

            {/* Add Address Form */}
            {showAddForm && (
              <div className="mt-4 border-t border-gray-100 pt-4 space-y-3 animate-fadeIn">
                <h3 className="font-semibold text-gray-700 text-sm">{t.addNewAddress}</h3>
                {[
                  { key: "label", placeholder: "Label (Home, Work...)" },
                  { key: "street", placeholder: "Street / House No." },
                  { key: "city", placeholder: "City" },
                  { key: "pincode", placeholder: "Pincode" },
                  { key: "phone", placeholder: "Phone Number" },
                ].map(({ key, placeholder }) => (
                  <input
                    key={key}
                    className="form-input"
                    placeholder={placeholder}
                    value={newAddress[key]}
                    onChange={(e) => setNewAddress({ ...newAddress, [key]: e.target.value })}
                  />
                ))}
                <div className="flex gap-2">
                  <button onClick={addAddress} className="btn-primary flex-1">Save Address</button>
                  <button onClick={() => setShowAddForm(false)} className="btn-secondary px-4">Cancel</button>
                </div>
              </div>
            )}
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FiCreditCard className="text-green-600" /> Payment Method
            </h2>
            <div className="space-y-3">
              <button
                onClick={placeOrder}
                disabled={loading}
                className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 hover:border-green-400 hover:bg-green-50 transition text-left group disabled:opacity-60"
              >
                <div className="w-10 h-10 bg-gray-100 group-hover:bg-green-100 rounded-xl flex items-center justify-center text-xl transition">
                  💵
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{t.cashOnDelivery}</p>
                  <p className="text-xs text-gray-500">Pay when your order arrives</p>
                </div>
              </button>

              <button
                onClick={payWithStripe}
                disabled={loading}
                className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition text-left group disabled:opacity-60"
              >
                <div className="w-10 h-10 bg-gray-100 group-hover:bg-blue-100 rounded-xl flex items-center justify-center text-xl transition">
                  💳
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{t.payWithCard}</p>
                  <p className="text-xs text-gray-500">Secure payment via Stripe</p>
                </div>
              </button>
            </div>

            {loading && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Processing...
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Order Summary */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-20">
            <h2 className="font-bold text-gray-900 mb-4">{t.orderSummary}</h2>
            <div className="space-y-3 mb-4">
              {validItems.map((item) => (
                <div key={item._id} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.product.image || "https://via.placeholder.com/40"}
                    alt={item.product.name}
                    className="w-10 h-10 rounded-lg object-contain bg-gray-50"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/40?text=🛒"; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{item.product.name}</p>
                    <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-semibold">₹{item.priceAtPurchase * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{cart.totalAmount}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="text-green-600 font-medium">FREE</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-100 pt-2">
                <span>Total</span>
                <span>₹{cart.totalAmount}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-xl p-3">
              <FiTruck className="text-green-600 flex-shrink-0" />
              <span>Estimated delivery: <strong className="text-gray-600">10–20 minutes</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
