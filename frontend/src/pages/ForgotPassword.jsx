import { useState } from "react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import API from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import LanguageSelector from "../components/LanguageSelector";
import { FiMail, FiArrowLeft, FiShoppingBag, FiCheckCircle } from "react-icons/fi";

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await API.post("/auth/forgot-password", { email });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4">
      <div className="absolute top-4 right-4">
        <LanguageSelector compact />
      </div>

      <div className="w-full max-w-md animate-fadeIn">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <FiShoppingBag className="text-3xl text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">GroceryPro</h1>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          {sent ? (
            /* Success state */
            <div className="text-center animate-fadeIn">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCheckCircle className="text-green-600 text-3xl" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h2>
              <p className="text-gray-500 mb-6">
                If <strong>{email}</strong> is registered, we've sent a password reset link.
                Check your inbox and spam folder.
              </p>
              <p className="text-sm text-gray-400 mb-6">
                The link expires in <strong>1 hour</strong>.
              </p>
              <Link to="/" className="btn-primary inline-block px-8">
                Back to Login
              </Link>
            </div>
          ) : (
            /* Form state */
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.forgotTitle}</h2>
              <p className="text-gray-500 mb-7">{t.forgotSubtitle}</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="fp-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t.emailLabel}
                  </label>
                  <div className="relative">
                    <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      id="fp-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="form-input pl-11"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Sending...
                    </>
                  ) : t.sendResetLink}
                </button>
              </form>
            </>
          )}

          {!sent && (
            <Link
              to="/"
              className="flex items-center justify-center gap-1.5 mt-6 text-sm text-gray-500 hover:text-gray-700 transition"
            >
              <FiArrowLeft size={14} />
              {t.backToLogin}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
