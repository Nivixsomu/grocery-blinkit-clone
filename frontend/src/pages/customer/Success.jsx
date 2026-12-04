import { useNavigate, useSearchParams } from "react-router-dom";
import { FiCheckCircle, FiPackage, FiShoppingBag } from "react-icons/fi";

export default function Success() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-6">
      <div className="text-center max-w-sm w-full animate-bounceIn">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiCheckCircle className="text-green-600 text-5xl" />
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Your Order has been accepted
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          Your items have been placed and are being prepared by your local Kirana store.
        </p>

        <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-5 mb-6 text-left space-y-2.5">
          {orderId && (
            <div className="flex items-center justify-between text-xs border-b border-gray-100 pb-2">
              <span className="text-gray-500">Order ID</span>
              <span className="font-bold text-gray-900">#{orderId.slice(-6).toUpperCase()}</span>
            </div>
          )}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
              <FiPackage className="text-green-600" />
            </div>
            <div>
              <p className="font-bold text-gray-800 text-sm">Email OTP Delivery Verification</p>
              <p className="text-xs text-gray-500">
                When our delivery partner reaches you, you'll receive a 6-digit OTP on your registered email to confirm delivery.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate("/customer/orders")}
            className="btn-primary py-3.5 flex items-center justify-center gap-2"
          >
            <FiPackage /> View Order History
          </button>
          <button
            type="button"
            onClick={() => navigate("/customer/home")}
            className="btn-secondary py-3.5 flex items-center justify-center gap-2"
          >
            <FiShoppingBag /> Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
