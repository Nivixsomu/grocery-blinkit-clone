import { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import API, { addToCart } from "../../utils/api";
import { toast } from "react-hot-toast";
import ProductCard from "../../components/ProductCard";
import BottomNav from "../../components/BottomNav";
import { FiSearch, FiSliders, FiArrowLeft, FiX } from "react-icons/fi";

const CATEGORY_CARDS = [
  { id: "Fresh Vegetables", icon: "🥦", bg: "bg-emerald-50 border-emerald-200" },
  { id: "Fresh Fruits", icon: "🍎", bg: "bg-red-50 border-red-200" },
  { id: "Dairy Products", icon: "🥛", bg: "bg-blue-50 border-blue-200" },
  { id: "Bread and Bakery", icon: "🍞", bg: "bg-amber-50 border-amber-200" },
  { id: "Atta, Flour and Grains", icon: "🌾", bg: "bg-yellow-50 border-yellow-200" },
  { id: "Rice", icon: "🍚", bg: "bg-orange-50 border-orange-200" },
  { id: "Dal and Pulses", icon: "🫘", bg: "bg-amber-50 border-amber-200" },
  { id: "Cooking Oil and Ghee", icon: "🫗", bg: "bg-lime-50 border-lime-200" },
  { id: "Spices and Masalas", icon: "🌶️", bg: "bg-rose-50 border-rose-200" },
  { id: "Salt and Sugar", icon: "🧂", bg: "bg-slate-50 border-slate-200" },
  { id: "Biscuits and Cookies", icon: "🍪", bg: "bg-orange-50 border-orange-200" },
  { id: "Namkeen and Snacks", icon: "🥨", bg: "bg-yellow-50 border-yellow-200" },
  { id: "Chocolates and Sweets", icon: "🍫", bg: "bg-pink-50 border-pink-200" },
  { id: "Tea and Coffee", icon: "☕", bg: "bg-stone-100 border-stone-200" },
  { id: "Cold Drinks and Beverages", icon: "🥤", bg: "bg-sky-50 border-sky-200" },
  { id: "Instant Food and Noodles", icon: "🍜", bg: "bg-red-50 border-red-200" },
  { id: "Dry Fruits and Nuts", icon: "🥜", bg: "bg-amber-50 border-amber-200" },
  { id: "Personal Care", icon: "🧴", bg: "bg-purple-50 border-purple-200" },
  { id: "Household Cleaning", icon: "🧹", bg: "bg-teal-50 border-teal-200" },
  { id: "Home Essentials", icon: "🧽", bg: "bg-cyan-50 border-cyan-200" },
  { id: "Pooja Essentials", icon: "🪔", bg: "bg-orange-50 border-orange-200" },
  { id: "Packaged Food", icon: "🥫", bg: "bg-indigo-50 border-indigo-200" },
];

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialCategory = searchParams.get("category") || "";
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [favIds, setFavIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const fetchAll = useCallback(async () => {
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
      const map = {};
      res.data?.items?.forEach((i) => {
        if (i.product) map[i.product._id || i.product] = i.quantity;
      });
      setCartItems(map);
    } catch {}
  }, []);

  const fetchFavs = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await API.get("/auth/favorites");
      setFavIds(new Set((res.data || []).map((p) => p._id)));
    } catch {}
  }, []);

  useEffect(() => {
    fetchAll();
    fetchCart();
    fetchFavs();
  }, [fetchAll, fetchCart, fetchFavs]);

  useEffect(() => {
    const cat = searchParams.get("category") || "";
    setSelectedCategory(cat);
  }, [searchParams]);

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory) {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedBrand !== "All") {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q)
      );
    }
    if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, selectedCategory, selectedBrand, search, sortBy]);

  const handleAdd = async (productId) => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await addToCart(productId, 1);
      setCartItems((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
    } catch {
      toast.error("Could not add item");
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
    } catch {
      toast.error("Could not update cart");
    }
  };

  const handleToggleFav = async (productId) => {
    if (!isLoggedIn) {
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
    } catch {}
  };

  const selectCategory = (catId) => {
    setSelectedCategory(catId);
    if (catId) setSearchParams({ category: catId });
    else setSearchParams({});
  };

  const cartCount = Object.values(cartItems).reduce((s, q) => s + q, 0);
  const showProductGrid = Boolean(selectedCategory || search.trim() || selectedBrand !== "All");

  return (
    <div className="min-h-screen bg-[#f8faf8] pb-24 md:pb-10">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {selectedCategory ? (
              <button
                type="button"
                onClick={() => selectCategory("")}
                className="p-2 rounded-xl hover:bg-gray-100"
              >
                <FiArrowLeft />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/customer/home")}
                className="p-2 rounded-xl hover:bg-gray-100 hidden md:block"
              >
                <FiArrowLeft />
              </button>
            )}
            <h1 className="text-lg font-bold text-gray-900 truncate">
              {selectedCategory || "Find Products"}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center gap-1.5 text-xs font-semibold"
          >
            <FiSliders size={15} /> Filters
          </button>
        </div>

        {/* Search */}
        <div className="max-w-6xl mx-auto px-4 pb-3">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Store..."
              className="w-full h-11 bg-gray-100 focus:bg-white border border-transparent focus:border-green-500 rounded-2xl pl-11 pr-10 text-sm outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              >
                <FiX size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        {showFilters && (
          <div className="max-w-6xl mx-auto px-4 pb-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-semibold bg-gray-100 rounded-xl px-3 py-2 outline-none"
            >
              <option value="newest">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="text-xs font-semibold bg-gray-100 rounded-xl px-3 py-2 outline-none"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b === "All" ? "All Brands" : b}
                </option>
              ))}
            </select>

            {(selectedCategory || selectedBrand !== "All") && (
              <button
                type="button"
                onClick={() => {
                  selectCategory("");
                  setSelectedBrand("All");
                  setSortBy("newest");
                }}
                className="text-xs font-semibold text-red-600 px-2 py-1"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-4">
        {!showProductGrid ? (
          /* 22 Category Cards Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {CATEGORY_CARDS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.id)}
                className={`p-5 rounded-2xl border ${cat.bg} flex flex-col items-center justify-center gap-3 hover:shadow-md transition text-center`}
              >
                <span className="text-4xl">{cat.icon}</span>
                <span className="text-sm font-bold text-gray-800 leading-snug">{cat.id}</span>
              </button>
            ))}
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton h-56 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <p className="text-gray-500 mb-3">No products found in this selection.</p>
            <button
              type="button"
              onClick={() => {
                selectCategory("");
                setSearch("");
                setSelectedBrand("All");
              }}
              className="btn-primary text-sm"
            >
              Browse All Categories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {filtered.map((p) => (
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
      </div>

      <BottomNav cartCount={cartCount} />
    </div>
  );
}

