import { useEffect, useState } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { FiLogOut, FiMail, FiCheckCircle, FiTruck } from "react-icons/fi";

export default function DeliveryHome() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [otpMap, setOtpMap] = useState({});
  const [otpSentMap, setOtpSentMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders/delivery/my-orders");
      setOrders(res.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load assigned orders");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    setLoadingId(orderId);
    try {
      const payload = { status };
      if (status === "delivered") {
        payload.otp = (otpMap[orderId] || "").trim();
        if (!payload.otp) {
          toast.error("Please enter the 6-digit delivery OTP");
          setLoadingId(null);
          return;
        }
      }

      await API.put(`/orders/delivery/update-status/${orderId}`, payload);
      toast.success(status === "delivered" ? "Order marked as Delivered!" : "Status updated");
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setLoadingId(null);
    }
  };

  const handleReachedCustomer = async (orderId) => {
    setLoadingId(orderId);
    try {
      const res = await API.post(`/orders/delivery/reached-customer/${orderId}`);
      toast.success(res.data.message || "Delivery OTP sent to customer email!");
      setOtpSentMap((prev) => ({ ...prev, [orderId]: true }));
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send delivery OTP");
    } finally {
      setLoadingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-green-600 text-white rounded-xl flex items-center justify-center">
              <FiTruck size={20} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Assigned Deliveries</h1>
              <p className="text-xs text-gray-500">Email OTP verified delivery workflow</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 bg-white border border-gray-200 px-3 py-2 rounded-xl"
          >
            <FiLogOut /> Logout
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-500">
            No orders assigned yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const hasOtpActive = Boolean(order.deliveryOtpLastSentAt || otpSentMap[order._id]);
              return (
                <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-bold text-gray-900">
                      Order #{order._id.slice(-6).toUpperCase()}
                    </h2>
                    <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                      {order.orderStatus.replace(/_/g, " ")}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700">
                    <strong>Address:</strong> {order.address?.street}, {order.address?.city} - {order.address?.pincode}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    <strong>Phone:</strong> {order.address?.phone}
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-1">
                    Total: ₹{order.totalAmount} ({order.paymentMethod === "stripe" ? "Online" : "COD"})
                  </p>

                  <div className="bg-gray-50 rounded-xl p-3 my-3 text-xs text-gray-700 space-y-1">
                    <p className="font-bold text-gray-900">Items:</p>
                    {order.items.map((i) => (
                      <p key={i._id}>
                        {i.name} × {i.quantity}
                      </p>
                    ))}
                  </div>

                  {order.orderStatus === "confirmed" && (
                    <button
                      disabled={loadingId === order._id}
                      onClick={() => updateStatus(order._id, "picked")}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition"
                    >
                      Mark as Picked
                    </button>
                  )}

                  {order.orderStatus === "picked" && (
                    <div className="space-y-2">
                      <button
                        disabled={loadingId === order._id}
                        onClick={() => updateStatus(order._id, "out_for_delivery")}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-sm transition"
                      >
                        Out for Delivery
                      </button>
                    </div>
                  )}

                  {order.orderStatus === "out_for_delivery" && (
                    <div className="space-y-3 pt-2 border-t border-gray-100">
                      <button
                        disabled={loadingId === order._id}
                        onClick={() => handleReachedCustomer(order._id)}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition"
                      >
                        <FiMail />
                        {hasOtpActive ? "Resend Delivery OTP to Customer Email" : "Reached Customer — Send Delivery OTP"}
                      </button>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Enter 6-digit Email OTP"
                          maxLength={6}
                          className="form-input h-11 text-center font-bold tracking-widest"
                          value={otpMap[order._id] || ""}
                          onChange={(e) =>
                            setOtpMap({
                              ...otpMap,
                              [order._id]: e.target.value.replace(/\D/g, ""),
                            })
                          }
                        />
                        <button
                          disabled={loadingId === order._id}
                          onClick={() => updateStatus(order._id, "delivered")}
                          className="btn-primary px-5 shrink-0 text-sm"
                        >
                          Verify & Deliver
                        </button>
                      </div>
                    </div>
                  )}

                  {order.orderStatus === "delivered" && (
                    <p className="text-green-600 font-bold text-sm flex items-center gap-1.5 mt-2">
                      <FiCheckCircle /> Delivered Successfully
                      {order.deliveredAt && (
                        <span className="text-xs font-normal text-gray-400 ml-1">
                          ({new Date(order.deliveredAt).toLocaleString("en-IN")})
                        </span>
                      )}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
