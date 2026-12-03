import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import API, { addToCart } from "../../utils/api";
import { toast } from "react-hot-toast";
import ProductCard from "../../components/ProductCard";
import BottomNav from "../../components/BottomNav";
import LocationModal from "../../components/LocationModal";
import { useLocationContext } from "../../context/LocationContext";
import {
  FiSearch, FiShoppingCart, FiMapPin, FiChevronDown, FiChevronRight,
  FiUser, FiAlertTriangle, FiDownload
} from "react-icons/fi";
import { RiLeafLine } from "react-icons/ri";

const FEATURED_CATEGORIES = [
  { id: "Fresh Vegetables", name: "Vegetables", icon: "🥦", bg: "bg-emerald-50 border-emerald-100" },
  { id: "Fresh Fruits", name: "Fruits", icon: "🍎", bg: "bg-red-50 border-red-100" },
  { id: "Dairy Products", name: "Dairy", icon: "🥛", bg: "bg-blue-50 border-blue-100" },
  { id: "Atta, Flour and Grains", name: "Atta & Flour", icon: "🌾", bg: "bg-amber-50 border-amber-100" },
  { id: "Rice", name: "Rice", icon: "🍚", bg: "bg-orange-50 border-orange-100" },
  { id: "Dal and Pulses", name: "Dal & Pulses", icon: "🫘", bg: "bg-yellow-50 border-yellow-100" },
  { id: "Cooking Oil and Ghee", name: "Oil & Ghee", icon: "🫗", bg: "bg-lime-50 border-lime-100" },
  { id: "Spices and Masalas", name: "Masalas", icon: "🌶️", bg: "bg-rose-50 border-rose-100" },
  { id: "Tea and Coffee", name: "Tea & Coffee", icon: "☕", bg: "bg-stone-100 border-stone-200" },
  { id: "Biscuits and Cookies", name: "Biscuits", icon: "🍪", bg: "bg-amber-50 border-amber-100" },
];

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-3.5 flex flex-col gap-3">
      <div className="skeleton aspect-square w-full rounded-xl" />
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-1/3 rounded" />
      <div className="skeleton h-8 w-full rounded-xl mt-2" />
    </div>
  );
}

export default function CustomerHome() {
  const navigate = useNavigate();
  const { location } = useLocationContext();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(null);
  const [cartItems, setCartItems] = useState({});
  const [favIds, setFavIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setInstallPrompt(null);
  };

  const fetchProducts = useCallback(async () => {
    try {
      const res = await API.get("/products/public/all");
      setProducts(res.data || []);
    } catch {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCart = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await API.get("/cart");
      setCart(res.data);
      const map = {};
      res.data?.items?.forEach((item) => {
        if (item.product) map[item.product._id || item.product] = item.quantity;
      });
      setCartItems(map);
    } catch {}
  }, []);

  const fetchFavorites = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await API.get("/auth/favorites");
      setFavIds(new Set((res.data || []).map((p) => p._id)));
    } catch {}
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCart();
    fetchFavorites();
  }, [fetchProducts, fetchCart, fetchFavorites]);

  const handleAdd = async (productId) => {
    if (!isLoggedIn) {
      toast("Please log in to add items to cart", { icon: "🔐" });
      navigate("/login");
      return;
    }
    try {
      await addToCart(productId, 1);
      setCartItems((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
      fetchCart();
    } catch {
      toast.error("Could not add to cart");
    }
  };

  const handleRemove = async (productId) => {
    try {
      await API.post("/cart/remove", { productId });
      setCartItems((prev) => {
        const next = (prev[productId] || 1) - 1;
        if (next <= 0) {
          const copy = { ...prev };
          delete copy[productId];
          return copy;
        }
        return { ...prev, [productId]: next };
      });
      fetchCart();
    } catch {
      toast.error("Could not update cart");
    }
  };

  const handleToggleFav = async (productId) => {
    if (!isLoggedIn) {
      toast("Please log in to save favourites", { icon: "❤️" });
      navigate("/login");
      return;
    }
    try {
      const res = await API.post(`/auth/favorites/${productId}`);
      setFavIds((prev) => {
        const next = new Set(prev);
        if (res.data.isFavorite) next.add(productId);
        else next.delete(productId);
        return next;
      });
      toast.success(res.data.message);
    } catch {
      toast.error("Could not update favourites");
    }
  };

  const cartCount = useMemo(
    () => Object.values(cartItems).reduce((sum, q) => sum + q, 0),
    [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const exclusiveOffers = useMemo(
    () => products.filter((p) => p.mrp && p.mrp > p.price).slice(0, 6),
    [products]
  );

  const bestSelling = useMemo(() => products.slice(0, 6), [products]);

  return (
    <div className="min-h-screen bg-[#f8faf8] pb-24 md:pb-12">
      {/* TOP STICKY HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Brand + Location */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-green-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm shadow-green-200">
              <RiLeafLine size={22} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-gray-900 text-base tracking-tight">FreshKart</span>
                <span className="hidden sm:inline-block text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                  KIRANA
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                className="flex items-center gap-1 text-xs text-gray-600 hover:text-green-700 truncate max-w-[200px] sm:max-w-xs"
              >
                <FiMapPin className="text-green-600 shrink-0" size={12} />
                <span className="truncate font-medium">
                  {location.locality ? `${location.locality}, ` : ""}
                  {location.city} - {location.pincode}
                </span>
                <FiChevronDown size={13} className="shrink-0" />
              </button>
            </div>
          </div>

          {/* Desktop Navigation & Cart */}
          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="hidden sm:flex items-center gap-1.5 text-xs font-bold bg-green-50 text-green-700 border border-green-200 px-3 py-2 rounded-xl hover:bg-green-100 transition"
              >
                <FiDownload size={14} /> Install App
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("/customer/explore")}
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-gray-700 hover:text-green-600 px-3 py-2 rounded-xl hover:bg-gray-50"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => navigate("/customer/favourites")}
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-gray-700 hover:text-green-600 px-3 py-2 rounded-xl hover:bg-gray-50"
            >
              Favourites
            </button>
            <button
              type="button"
              onClick={() => navigate("/customer/cart")}
              className="relative flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3.5 py-2 rounded-xl font-semibold text-sm shadow-sm transition"
            >
              <FiShoppingCart size={16} />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="bg-white text-green-700 text-xs font-extrabold px-1.5 py-0.5 rounded-full leading-none">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate("/customer/account")}
              className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition"
              aria-label="Account"
            >
              <FiUser size={18} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="max-w-6xl mx-auto px-4 pb-3">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Atta, Dal, Amul Milk, Parle-G, Fresh Tomatoes..."
              className="w-full h-11 bg-gray-100/90 focus:bg-white border border-transparent focus:border-green-500 rounded-2xl pl-11 pr-4 text-sm text-gray-900 placeholder-gray-500 outline-none transition"
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-4 space-y-6">
        {/* Non-serviceable warning */}
        {location.serviceable === false && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-amber-800 text-xs sm:text-sm">
              <FiAlertTriangle className="shrink-0 text-amber-600" size={18} />
              <span>
                PIN code <strong>{location.pincode}</strong> is not serviceable yet. Switch to a serviceable PIN code (e.g. 482001, Jabalpur) to place orders.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="text-xs font-bold text-amber-900 bg-amber-200/70 px-3 py-1.5 rounded-xl shrink-0"
            >
              Change
            </button>
          </div>
        )}

        {/* Mobile PWA Install Banner */}
        {installPrompt && (
          <div className="sm:hidden bg-green-600 text-white rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-md shadow-green-200">
            <div className="flex items-center gap-2.5">
              <RiLeafLine size={22} />
              <div>
                <p className="text-sm font-bold leading-tight">Install FreshKart App</p>
                <p className="text-[11px] text-green-100">Fast one-tap Kirana shopping</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleInstallPwa}
              className="bg-white text-green-700 font-bold text-xs px-3.5 py-2 rounded-xl shrink-0"
            >
              Install
            </button>
          </div>
        )}

        {/* Search Results View */}
        {search.trim() ? (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-gray-900">
                Search results for "{search}" ({filteredProducts.length})
              </h2>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-xs font-semibold text-green-600 hover:underline"
              >
                Clear
              </button>
            </div>
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-500">
                No matching Indian Kirana products found.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p._id}
                    product={p}
                    cartQty={cartItems[p._id] || 0}
                    onAdd={handleAdd}
                    onRemove={handleRemove}
                    isFav={favIds.has(p._id)}
                    onToggleFav={handleToggleFav}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* PROMOTIONAL BANNER */}
            <section className="rounded-3xl bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white p-5 sm:p-8 shadow-lg shadow-green-100 relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/10 rounded-full" />
              <div className="relative z-10 max-w-lg">
                <span className="inline-block bg-white/20 backdrop-blur-sm text-xs font-bold px-3 py-1 rounded-full mb-3">
                  🇮🇳 Fresh Indian Kirana • Jabalpur & Serviceable PINs
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
                  Fresh Vegetables, Atta, Dal & Daily Essentials
                </h1>
                <p className="text-green-50 text-xs sm:text-sm mb-4">
                  Up to 20% OFF on everyday staples, dairy & fresh farm produce. Free delivery on orders above ₹199.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/customer/explore")}
                  className="bg-white text-green-700 hover:bg-green-50 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-sm transition"
                >
                  Explore 22 Categories →
                </button>
              </div>
            </section>

            {/* GROCERY CATEGORIES STRIP */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-gray-900">Groceries & Categories</h2>
                <button
                  type="button"
                  onClick={() => navigate("/customer/explore")}
                  className="text-sm font-semibold text-green-600 flex items-center gap-0.5 hover:underline"
                >
                  See all <FiChevronRight size={15} />
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {FEATURED_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(`/customer/explore?category=${encodeURIComponent(cat.id)}`)}
                    className={`shrink-0 w-24 sm:w-28 p-3 rounded-2xl border ${cat.bg} flex flex-col items-center gap-2 hover:shadow-sm transition`}
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="text-xs font-semibold text-gray-800 text-center leading-tight">
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* EXCLUSIVE OFFERS */}
            {exclusiveOffers.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-900">Exclusive Offers</h2>
                  <button
                    type="button"
                    onClick={() => navigate("/customer/explore")}
                    className="text-sm font-semibold text-green-600 flex items-center gap-0.5 hover:underline"
                  >
                    See all <FiChevronRight size={15} />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
                  {exclusiveOffers.map((p) => (
                    <ProductCard
                      key={p._id}
                      product={p}
                      cartQty={cartItems[p._id] || 0}
                      onAdd={handleAdd}
                      onRemove={handleRemove}
                      isFav={favIds.has(p._id)}
                      onToggleFav={handleToggleFav}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* BEST SELLING / RECENTLY ADDED */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-gray-900">Best Selling Kirana</h2>
                <button
                  type="button"
                  onClick={() => navigate("/customer/explore")}
                  className="text-sm font-semibold text-green-600 flex items-center gap-0.5 hover:underline"
                >
                  See all <FiChevronRight size={15} />
                </button>
              </div>
              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                  {[...Array(8)].map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                  {bestSelling.map((p) => (
                    <ProductCard
                      key={p._id}
                      product={p}
                      cartQty={cartItems[p._id] || 0}
                      onAdd={handleAdd}
                      onRemove={handleRemove}
                      isFav={favIds.has(p._id)}
                      onToggleFav={handleToggleFav}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* ALL PRODUCTS PREVIEW */}
            {!loading && products.length > 6 && (
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-900">Recommended For You</h2>
                  <button
                    type="button"
                    onClick={() => navigate("/customer/explore")}
                    className="text-sm font-semibold text-green-600 flex items-center gap-0.5 hover:underline"
                  >
                    Browse all {products.length} <FiChevronRight size={15} />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                  {products.slice(6, 21).map((p) => (
                    <ProductCard
                      key={p._id}
                      product={p}
                      cartQty={cartItems[p._id] || 0}
                      onAdd={handleAdd}
                      onRemove={handleRemove}
                      isFav={favIds.has(p._id)}
                      onToggleFav={handleToggleFav}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <LocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
      />

      <BottomNav cartCount={cartCount} />
    </div>
  );
}
