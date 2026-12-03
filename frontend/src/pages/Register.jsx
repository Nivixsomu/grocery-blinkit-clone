import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import API from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";
import {
  FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff,
  FiCheckCircle, FiArrowLeft, FiClock, FiKey
} from "react-icons/fi";
import { RiLeafLine } from "react-icons/ri";

export default function Register() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Email OTP Verification state
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [isDev, setIsDev] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!form.name.trim()) { toast.error("Please enter your full name"); return; }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) { toast.error("Please enter a valid email address"); return; }

    const cleanPhone = form.phone.replace(/[\s-]/g, "");
    if (!/^(\+91)?[6-9][0-9]{9}$/.test(cleanPhone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number");
      return;
    }
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (form.password !== form.confirmPassword) { toast.error("Passwords do not match"); return; }

    setLoading(true);
    try {
      const res = await API.post("/auth/send-register-otp", {
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        phone: cleanPhone.startsWith("+91") ? cleanPhone : `+91${cleanPhone}`,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      toast.success(res.data.message || "Verification OTP sent to your email!");
      setIsDev(Boolean(res.data.isDev));
      setCooldown(res.data.cooldown || 60);
      setStep("otp");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send Email OTP. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || loading) return;
    setLoading(true);
    try {
      const cleanPhone = form.phone.replace(/[\s-]/g, "");
      const res = await API.post("/auth/send-register-otp", {
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        phone: cleanPhone.startsWith("+91") ? cleanPhone : `+91${cleanPhone}`,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success("New OTP sent to your email!");
      setCooldown(res.data.cooldown || 60);
      setOtp("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!otp.trim() || otp.trim().length < 4) {
      toast.error("Please enter the 6-digit email OTP");
      return;
    }

    setLoading(true);
    try {
      const cleanPhone = form.phone.replace(/[\s-]/g, "");
      const res = await API.post("/auth/verify-register-otp", {
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        phone: cleanPhone.startsWith("+91") ? cleanPhone : `+91${cleanPhone}`,
        password: form.password,
        role: "customer",
        otp: otp.trim(),
      });

      toast.success("Email verified! Welcome to FreshKart Kirana.");

      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role || "customer");
        localStorage.setItem("userName", res.data.user?.name || form.name);
        localStorage.setItem("userEmail", res.data.user?.email || form.email);
        navigate("/customer/home");
      } else {
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP. Please check and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f4faf5] via-white to-[#edf7f0]">
      {/* LEFT BRAND PANEL (Desktop) */}
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-gradient-to-br from-green-600 to-emerald-800 p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -translate-y-40 translate-x-40 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-32 -translate-x-32 blur-2xl" />
        <div className="relative z-10 text-center max-w-md">
          <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mb-6 mx-auto backdrop-blur-sm">
            <RiLeafLine className="text-4xl text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-3">FreshKart Kirana</h1>
          <p className="text-green-100 text-lg mb-8">
            Your neighbourhood Indian Kirana store, delivered fresh to your doorstep.
          </p>
          <div className="space-y-3 text-left bg-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <p className="text-sm font-medium text-green-50">✓ Authentic Indian Kirana & Fresh Produce</p>
            <p className="text-sm font-medium text-green-50">✓ Secure Email OTP Account Verification</p>
            <p className="text-sm font-medium text-green-50">✓ Fast Delivery across Jabalpur & Serviceable PINs</p>
          </div>
        </div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div className="flex flex-col justify-center items-center flex-1 p-6 sm:p-10 relative">
        <div className="absolute top-4 right-4">
          <LanguageSelector compact />
        </div>

        <div className="w-full max-w-md animate-fadeIn">
          <div className="lg:hidden text-center mb-6">
            <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-green-200">
              <RiLeafLine className="text-2xl text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">FreshKart Kirana</h1>
          </div>

          {step === "form" ? (
            <>
              <h2 className="text-3xl font-bold text-gray-900 mb-1">
                {t.registerTitle || "Sign Up"}
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                Enter your details to create your grocery account
              </p>

              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <div className="relative">
                    <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      required
                      placeholder="Rahul Sharma"
                      className="form-input pl-11"
                      value={form.name}
                      onChange={update("name")}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      className="form-input pl-11"
                      value={form.email}
                      onChange={update("email")}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile Number (+91)</label>
                  <div className="relative">
                    <FiPhone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      className="form-input pl-11"
                      value={form.phone}
                      onChange={update("phone")}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Min. 6 characters"
                      className="form-input pl-11 pr-11"
                      value={form.password}
                      onChange={update("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type={showConfirm ? "text" : "password"}
                      required
                      placeholder="Re-enter password"
                      className={`form-input pl-11 pr-11 ${
                        form.confirmPassword && form.password !== form.confirmPassword
                          ? "border-red-400 focus:ring-red-400"
                          : ""
                      }`}
                      value={form.confirmPassword}
                      onChange={update("confirmPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirm ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3.5 text-base shadow-md shadow-green-200 mt-2"
                >
                  {loading ? "Sending Email OTP..." : "Continue & Verify Email"}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-6">
                Already have an account?{" "}
                <Link to="/login" className="text-green-600 font-semibold hover:underline">
                  Log In
                </Link>
              </p>
            </>
          ) : (
            /* STEP 2: EMAIL OTP VERIFICATION */
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setStep("form")}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4"
              >
                <FiArrowLeft /> Back
              </button>

              <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mb-4">
                <FiKey className="text-green-600 text-xl" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-1">Verify your email</h2>
              <p className="text-gray-500 text-sm mb-6">
                Enter the 6-digit verification code sent to{" "}
                <strong className="text-gray-800">{form.email}</strong>
              </p>

              {isDev && (
                <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  Development mode: SMTP is not configured, so the OTP is logged on the backend console (or use <code className="font-bold">123456</code> locally).
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    6-Digit Email OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="Enter 6-digit code"
                    className="form-input text-center text-xl font-bold tracking-[0.4em]"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3.5 flex items-center justify-center gap-2"
                >
                  <FiCheckCircle />
                  {loading ? "Verifying..." : "Verify & Create Account"}
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between text-sm">
                <span className="text-gray-400 flex items-center gap-1">
                  <FiClock size={14} />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Didn't receive code?"}
                </span>
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={handleResendOtp}
                  className="text-green-600 font-semibold disabled:text-gray-300 hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
