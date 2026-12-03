import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API, { addToCart } from "../../utils/api";
import { toast } from "react-hot-toast";
import BottomNav from "../../components/BottomNav";
import { getProductFallback } from "../../utils/productImages";
import { getProductSize } from "../../components/ProductCard";
import { FiHeart, FiShoppingCart, FiTrash2, FiChevronRight } from "react-icons/fi";

export default function Favourites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const fetchFavorites = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }
    try {
      const res = await API.get("/auth/favorites");
      setFavorites(res.data || []);
    } catch {
      toast.error("Failed to load favourites");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCartCount = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await API.get("/cart");
      const count = (res.data?.items || []).reduce((s, i) => s + i.quantity, 0);
      setCartCount(count);
    } catch {}
  }, []);

  useEffect(() => {
    fetchFavorites();
    fetchCartCount();
  }, [fetchFavorites, fetchCartCount]);

  const removeFav = async (productId) => {
    try {
      await API.post(`/auth/favorites/${productId}`);
      setFavorites((prev) => prev.filter((p) => p._id !== productId));
      toast.success("Removed from favourites");
    } catch {
      toast.error("Could not remove");
    }
  };

  const addAllToCart = async () => {
    if (favorites.length === 0) return;
    try {
      for (const p of favorites) {
        if (p.stock > 0) await addToCart(p._id, 1);
      }
      toast.success("All available favourites added to cart!");
      navigate("/customer/cart");
    } catch {
      toast.error("Failed to add items to cart");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf8] pb-24 md:pb-10">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Favourite</h1>
          {favorites.length > 0 && (
            <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">
              {favorites.length} items
            </span>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-4">
        {!isLoggedIn ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center">
            <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiHeart size={28} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Log in to view Favourites</h2>
            <p className="text-sm text-gray-500 mb-5">Save your regular Indian Kirana items for quick reordering.</p>
            <button onClick={() => navigate("/login")} className="btn-primary px-8">
              Log In
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton h-20 rounded-2xl" />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center">
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiHeart size={28} />
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">No favourites yet</h2>
            <p className="text-sm text-gray-500 mb-5">Tap the heart icon on any product to save it here.</p>
            <button onClick={() => navigate("/customer/home")} className="btn-primary px-8">
              Browse Groceries
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-3xl border border-gray-100 divide-y divide-gray-100 overflow-hidden shadow-sm">
              {favorites.map((p) => (
                <div key={p._id} className="p-4 flex items-center gap-3.5 hover:bg-gray-50/70 transition">
                  <img
                    src={p.image || getProductFallback(p.category)}
                    alt={p.name}
                    onClick={() => navigate(`/customer/product/${p._id}`)}
                    className="w-16 h-16 rounded-xl object-cover bg-gray-50 cursor-pointer shrink-0"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getProductFallback(p.category);
                    }}
                  />
                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => navigate(`/customer/product/${p._id}`)}
                  >
                    <h3 className="font-bold text-gray-900 text-sm truncate">{p.name}</h3>
                    <p className="text-xs text-gray-400">{getProductSize(p)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-900 text-sm">₹{p.price}</span>
                    <button
                      type="button"
                      onClick={() => removeFav(p._id)}
                      className="p-2 text-gray-400 hover:text-red-500 rounded-lg"
                      title="Remove"
                    >
                      <FiTrash2 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/customer/product/${p._id}`)}
                      className="text-gray-400"
                    >
                      <FiChevronRight size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addAllToCart}
              className="btn-primary w-full py-4 mt-5 flex items-center justify-center gap-2 text-base shadow-lg shadow-green-200"
            >
              <FiShoppingCart /> Add All To Cart
            </button>
          </>
        )}
      </div>

      <BottomNav cartCount={cartCount} />
    </div>
  );
}

