import { useNavigate } from "react-router-dom";
import { FiAlertCircle, FiRefreshCw, FiShoppingBag } from "react-icons/fi";

export default function OrderFailed() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl border border-red-100 shadow-sm p-8 max-w-sm w-full text-center animate-fadeIn">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <FiAlertCircle className="text-red-600 text-4xl" />
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Oops! Order Failed</h1>
        <p className="text-sm text-gray-500 mb-6">
          Something went wrong while processing your order or payment. No amount has been charged if payment failed.
        </p>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => navigate("/customer/checkout")}
            className="btn-primary w-full py-3.5 flex items-center justify-center gap-2"
          >
            <FiRefreshCw /> Please Try Again
          </button>
          <button
            type="button"
            onClick={() => navigate("/customer/home")}
            className="w-full py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100 flex items-center justify-center gap-2 transition"
          >
            <FiShoppingBag /> Back to home
          </button>
        </div>
      </div>
    </div>
  );
}

