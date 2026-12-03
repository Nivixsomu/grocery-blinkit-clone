import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RiLeafLine } from "react-icons/ri";
import { FiShoppingBag, FiArrowRight } from "react-icons/fi";

export default function Welcome() {
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (token && role === "customer") {
      navigate("/customer/home", { replace: true });
      return;
    }
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, [navigate]);

  if (showSplash) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-600 to-emerald-700 flex flex-col items-center justify-center text-white p-6">
        <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mb-4 backdrop-blur-sm animate-bounceIn">
          <RiLeafLine className="text-5xl text-white" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">FreshKart</h1>
        <p className="text-green-100 text-sm tracking-widest uppercase mt-1">
          Indian Kirana Groceries
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-900 via-green-800 to-green-700 text-white flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/10 rounded-full blur-2xl" />
      <div className="absolute top-1/3 -left-20 w-56 h-56 bg-emerald-400/10 rounded-full blur-2xl" />

      <div className="relative z-10 flex items-center gap-2.5 pt-2">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
          <RiLeafLine className="text-2xl text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight">FreshKart Kirana</span>
      </div>

      <div className="relative z-10 my-auto py-10 max-w-md mx-auto w-full text-center">
        <div className="w-28 h-28 bg-white/15 rounded-full flex items-center justify-center mx-auto mb-8 backdrop-blur-sm border border-white/20">
          <FiShoppingBag className="text-5xl text-white" />
        </div>
        <h2 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">
          Welcome to our store
        </h2>
        <p className="text-green-100 text-base sm:text-lg mb-8">
          Get your daily Indian Kirana essentials, fresh fruits, vegetables & dairy delivered fast across Jabalpur and serviceable PIN codes.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => navigate("/customer/home")}
            className="w-full bg-green-500 hover:bg-green-400 active:scale-[0.99] text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-950/30 flex items-center justify-center gap-2 text-lg transition"
          >
            Get Started <FiArrowRight />
          </button>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => navigate("/login")}
              className="w-full bg-white text-green-800 hover:bg-green-50 font-bold py-3.5 rounded-2xl transition"
            >
              Log In
            </button>
            <button
              onClick={() => navigate("/register")}
              className="w-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold py-3.5 rounded-2xl transition"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-center text-xs text-green-200/80">
        Made for India (₹ INR • +91 • 6-digit PIN delivery)
      </p>
    </div>
  );
}

