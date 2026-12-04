import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../utils/api";
import { toast } from "react-hot-toast";

export default function VerifyOTP() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    setLoading(true);
    try {
      const res = await API.post(`/orders/delivery/reached-customer/${orderId}`);
      toast.success(res.data.message || "Delivery OTP sent to customer email!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async () => {
    if (!otp.trim()) {
      toast.error("Enter 6-digit OTP");
      return;
    }
    setLoading(true);
    try {
      await API.put(`/orders/delivery/update-status/${orderId}`, {
        status: "delivered",
        otp: otp.trim(),
      });
      toast.success("Order Delivered!");
      navigate("/delivery/home");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-7 rounded-2xl shadow-sm border border-gray-100 w-full max-w-sm space-y-4">
        <h2 className="text-xl font-bold text-center text-gray-900">
          Delivery OTP Verification
        </h2>
        <p className="text-xs text-gray-500 text-center">
          Click "Reached Customer" to email the 6-digit OTP to the customer, then enter it below.
        </p>

        <button
          type="button"
          disabled={loading}
          onClick={sendOtp}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm"
        >
          Reached Customer (Send OTP)
        </button>

        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          className="form-input text-center text-xl font-bold tracking-[0.3em]"
          placeholder="6-digit OTP"
        />

        <button
          type="button"
          disabled={loading}
          onClick={submitOtp}
          className="btn-primary w-full py-3"
        >
          Confirm Delivery
        </button>
      </div>
    </div>
  );
}
