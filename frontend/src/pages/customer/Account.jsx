import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import BottomNav from "../../components/BottomNav";
import {
  FiPackage, FiUser, FiMapPin, FiCreditCard, FiBell,
  FiHelpCircle, FiInfo, FiLogOut, FiChevronRight, FiTrash2, FiPlus
} from "react-icons/fi";

export default function Account() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [activeSection, setActiveSection] = useState(null); // "details" | "addresses" | "payment" | "help" | "about"
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [newAddress, setNewAddress] = useState({
    street: "", city: "Jabalpur", pincode: "482001", phone: "", label: "Home",
  });

  const token = localStorage.getItem("token");

  const fetchProfile = useCallback(async () => {
    if (!token) return;
    try {
      const res = await API.get("/auth/profile");
      setUser(res.data.user);
    } catch {}
  }, [token]);

  const fetchAddresses = useCallback(async () => {
    if (!token) return;
    try {
      const res = await API.get("/address");
      setAddresses(res.data || []);
    } catch {}
  }, [token]);

  const fetchCartCount = useCallback(async () => {
    if (!token) return;
    try {
      const res = await API.get("/cart");
      setCartCount((res.data?.items || []).reduce((s, i) => s + i.quantity, 0));
    } catch {}
  }, [token]);

  useEffect(() => {
    fetchProfile();
    fetchAddresses();
    fetchCartCount();
  }, [fetchProfile, fetchAddresses, fetchCartCount]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    toast.success("Logged out");
    navigate("/login");
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(newAddress.pincode.trim())) {
      toast.error("Enter a valid 6-digit Indian PIN code");
      return;
    }
    try {
      await API.post("/address/add", newAddress);
      toast.success("Delivery address saved!");
      setNewAddress({ street: "", city: "Jabalpur", pincode: "482001", phone: "", label: "Home" });
      fetchAddresses();
    } catch {
      toast.error("Could not save address");
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await API.delete(`/address/${id}`);
      setAddresses((prev) => prev.filter((a) => a._id !== id));
      toast.success("Address deleted");
    } catch {
      toast.error("Could not delete address");
    }
  };

  const menuItems = [
    { key: "orders", icon: FiPackage, label: "Orders", action: () => navigate("/customer/orders") },
    { key: "details", icon: FiUser, label: "My Details", action: () => setActiveSection(activeSection === "details" ? null : "details") },
    { key: "addresses", icon: FiMapPin, label: "Delivery Address", action: () => setActiveSection(activeSection === "addresses" ? null : "addresses") },
    { key: "payment", icon: FiCreditCard, label: "Payment Methods", action: () => setActiveSection(activeSection === "payment" ? null : "payment") },
    {
      key: "notifications",
      icon: FiBell,
      label: "Notifications",
      action: () => {
        setNotificationsEnabled(!notificationsEnabled);
        toast.success(`Order email notifications ${!notificationsEnabled ? "enabled" : "muted"}`);
      },
      rightText: notificationsEnabled ? "On" : "Off",
    },
    { key: "help", icon: FiHelpCircle, label: "Help & Support", action: () => setActiveSection(activeSection === "help" ? null : "help") },
    { key: "about", icon: FiInfo, label: "About", action: () => setActiveSection(activeSection === "about" ? null : "about") },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf8] pb-24 md:pb-10">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center font-extrabold text-xl shrink-0">
            {(user?.name || localStorage.getItem("userName") || "G")[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-gray-900 truncate">
              {user?.name || localStorage.getItem("userName") || "Guest Shopper"}
            </h1>
            <p className="text-xs text-gray-500 truncate">
              {user?.email || localStorage.getItem("userEmail") || "Log in to manage orders & addresses"}
            </p>
          </div>
          {!token && (
            <button onClick={() => navigate("/login")} className="btn-primary text-xs px-4 py-2">
              Log In
            </button>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        <div className="bg-white rounded-3xl border border-gray-100 divide-y divide-gray-100 overflow-hidden shadow-sm">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={item.action}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition text-left"
              >
                <div className="flex items-center gap-3.5">
                  <Icon className="text-gray-700" size={19} />
                  <span className="font-semibold text-gray-900 text-sm">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  {item.rightText && (
                    <span className="text-xs font-bold text-green-600">{item.rightText}</span>
                  )}
                  <FiChevronRight size={18} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Expandable Sub-panels */}
        {activeSection === "details" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-sm space-y-2">
            <h3 className="font-bold text-gray-900">Personal Details</h3>
            <p><span className="text-gray-500">Name:</span> {user?.name || "—"}</p>
            <p><span className="text-gray-500">Email:</span> {user?.email || "—"}</p>
            <p><span className="text-gray-500">Phone:</span> {user?.phone || "—"}</p>
            <p><span className="text-gray-500">Role:</span> <span className="capitalize">{user?.role || "customer"}</span></p>
          </div>
        )}

        {activeSection === "addresses" && token && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h3 className="font-bold text-gray-900">Saved Delivery Addresses</h3>
            {addresses.length === 0 ? (
              <p className="text-xs text-gray-500">No saved addresses yet.</p>
            ) : (
              <div className="space-y-2">
                {addresses.map((addr) => (
                  <div key={addr._id} className="p-3 rounded-xl border border-gray-100 flex items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full mr-2">
                        {addr.label || "Home"}
                      </span>
                      <span className="text-gray-800 font-medium">
                        {addr.street}, {addr.city} - {addr.pincode}
                      </span>
                      <p className="text-gray-400 mt-0.5">📞 {addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="p-2 text-gray-400 hover:text-red-500"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="space-y-2.5 pt-2 border-t border-gray-100">
              <p className="text-xs font-bold text-gray-700 flex items-center gap-1">
                <FiPlus /> Add New Indian Address
              </p>
              <input
                type="text"
                required
                placeholder="House No, Street, Locality"
                className="form-input h-10"
                value={newAddress.street}
                onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City (e.g. Jabalpur)"
                  className="form-input h-10"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="PIN Code (482001)"
                  className="form-input h-10"
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, "") })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  required
                  placeholder="Phone (+91...)"
                  className="form-input h-10"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                />
                <select
                  className="form-input h-10"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                >
                  <option value="Home">Home</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <button type="submit" className="btn-primary w-full py-2.5 text-xs">
                Save Address
              </button>
            </form>
          </div>
        )}

        {activeSection === "payment" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-sm space-y-2">
            <h3 className="font-bold text-gray-900">Supported Payment Methods</h3>
            <p className="text-gray-600">• Cash on Delivery (COD) — Pay upon OTP-verified delivery.</p>
            <p className="text-gray-600">• Online Card Payment via Stripe Checkout (INR ₹).</p>
          </div>
        )}

        {activeSection === "help" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-sm space-y-2">
            <h3 className="font-bold text-gray-900">Help & Support</h3>
            <p className="text-gray-600">For order or delivery OTP assistance, contact support@freshkartkirana.in or reach our Jabalpur hub.</p>
          </div>
        )}

        {activeSection === "about" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-sm space-y-1.5">
            <h3 className="font-bold text-gray-900">About FreshKart Kirana</h3>
            <p className="text-gray-600">Full-stack Indian Kirana Grocery Platform & Android PWA.</p>
            <p className="text-xs text-gray-400">Currency: INR (₹) • Serviceable PINs: Jabalpur, MP & expanding.</p>
          </div>
        )}

        {token && (
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-4 rounded-2xl bg-gray-100 hover:bg-red-50 text-green-700 hover:text-red-600 font-bold text-sm flex items-center justify-center gap-2 transition"
          >
            <FiLogOut /> Log Out
          </button>
        )}
      </div>

      <BottomNav cartCount={cartCount} />
    </div>
  );
}

