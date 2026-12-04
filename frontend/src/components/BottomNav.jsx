import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiGrid, FiShoppingCart, FiHeart, FiUser } from "react-icons/fi";

export default function BottomNav({ cartCount = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { label: "Shop", path: "/customer/home", icon: FiHome, match: ["/customer", "/customer/home"] },
    { label: "Explore", path: "/customer/explore", icon: FiGrid, match: ["/customer/explore"] },
    { label: "Cart", path: "/customer/cart", icon: FiShoppingCart, match: ["/customer/cart"], badge: cartCount },
    { label: "Favourite", path: "/customer/favourites", icon: FiHeart, match: ["/customer/favourites"] },
    { label: "Account", path: "/customer/account", icon: FiUser, match: ["/customer/account", "/customer/orders"] },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] md:hidden"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 h-16 px-1">
        {tabs.map((tab) => {
          const active = tab.match.includes(location.pathname);
          const Icon = tab.icon;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => navigate(tab.path)}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? "text-green-600 font-semibold" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <div className="relative">
                <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 bg-green-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {tab.badge > 99 ? "99+" : tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-none">{tab.label}</span>
              {active && (
                <span className="absolute top-0 w-8 h-0.5 bg-green-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

