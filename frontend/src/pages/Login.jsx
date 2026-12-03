import { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import API from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";
import { FiMail, FiLock, FiEye, FiEyeOff, FiShoppingBag } from "react-icons/fi";

export default function Login() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return; // prevent duplicate submissions

    setLoading(true);
    try {
      const res = await API.post("/auth/login", { email, password });
      toast.success("Login Successful!");
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      if (res.data.user?.name) localStorage.setItem("userName", res.data.user.name);
      if (res.data.user?.email) localStorage.setItem("userEmail", res.data.user.email);

      if (res.data.role === "customer")  navigate("/customer/home");
      else if (res.data.role === "vendor")   navigate("/vendor/dashboard");
      else if (res.data.role === "admin")    navigate("/admin/dashboard");
      else if (res.data.role === "delivery") navigate("/delivery/home");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* LEFT PANEL — branding */}
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-gradient-to-br from-green-600 to-emerald-700 p-12 text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-24 -translate-x-24" />

        <div className="relative z-10 text-center">
          <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mb-6 mx-auto backdrop-blur-sm">
            <FiShoppingBag className="text-4xl" />
          </div>
          <h1 className="text-4xl font-bold mb-3">GroceryPro</h1>
          <p className="text-green-100 text-lg mb-8">Fast & Fresh Delivery to Your Door</p>

          <div className="space-y-4 text-left">
            {[
              { emoji: "⚡", text: "Delivery in 10-20 minutes" },
              { emoji: "🥦", text: "Fresh & quality guaranteed" },
              { emoji: "💰", text: "Best prices in your area" },
              { emoji: "🔒", text: "Secure payments" },
            ].map(({ emoji, text }) => (
              <div key={text} className="flex items-center gap-3">
                <span className="text-2xl">{emoji}</span>
                <span className="text-green-100">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — form */}
      <div className="flex flex-col justify-center items-center flex-1 p-6 sm:p-12">
        {/* Language selector */}
        <div className="absolute top-4 right-4">
          <LanguageSelector compact />
        </div>

        <div className="w-full max-w-md animate-fadeIn">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <FiShoppingBag className="text-2xl text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">GroceryPro</h1>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-1">{t.loginTitle}</h2>
          <p className="text-gray-500 mb-8">{t.loginSubtitle}</p>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                {t.emailLabel}
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  className="form-input pl-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
                  {t.passwordLabel}
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  {t.forgotPassword}
                </Link>
              </div>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  className="form-input pl-11 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Signing in...
                </>
              ) : t.loginBtn}
            </button>
          </form>

          <p className="text-center mt-6 text-gray-600">
            {t.noAccount}{" "}
            <Link to="/register" className="text-green-600 font-semibold hover:text-green-700">
              {t.signUp}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
