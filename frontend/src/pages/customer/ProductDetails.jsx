import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API, { addToCart } from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiHeart, FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import { getProductFallback } from "../../utils/productImages";
import { getProductSize } from "../../components/ProductCard";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    API.get(`/products/public/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => toast.error("Product not found"))
      .finally(() => setLoading(false));

    if (localStorage.getItem("token")) {
      API.get("/auth/favorites")
        .then((res) => {
          setIsFav((res.data || []).some((p) => p._id === id));
        })
        .catch(() => {});
    }
  }, [id]);

  const handleToggleFav = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }
    try {
      const res = await API.post(`/auth/favorites/${id}`);
      setIsFav(res.data.isFavorite);
      toast.success(res.data.message);
    } catch {
      toast.error("Could not update favourites");
    }
  };

  const handleAddToBasket = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }
    setAdding(true);
    try {
      await addToCart(product._id, qty);
      toast.success(`Added ${qty} × ${product.name} to cart`);
      navigate("/customer/cart");
    } catch {
      toast.error("Could not add to cart");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-6 max-w-2xl mx-auto">
        <div className="skeleton h-72 w-full rounded-3xl mb-6" />
        <div className="skeleton h-6 w-2/3 mb-3" />
        <div className="skeleton h-4 w-1/3 mb-6" />
        <div className="skeleton h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <p className="text-gray-500 mb-4">Product not found.</p>
        <button onClick={() => navigate("/customer/home")} className="btn-primary">
          Back to Shop
        </button>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const size = getProductSize(product);

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="bg-gray-50 rounded-b-[2rem] border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 pt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-700"
          >
            <FiArrowLeft />
          </button>
          <span className="text-xs font-bold text-green-700 bg-green-100 px-3 py-1 rounded-full">
            {product.category}
          </span>
        </div>

        <div className="max-w-md mx-auto p-8 flex items-center justify-center">
          <img
            src={product.image || getProductFallback(product.category)}
            alt={product.name}
            className="w-64 h-64 object-cover rounded-3xl shadow-sm"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getProductFallback(product.category);
            }}
          />
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 pt-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            {product.brand && (
              <p className="text-xs font-bold uppercase tracking-wider text-green-600 mb-1">
                {product.brand}
              </p>
            )}
            <h1 className="text-2xl font-extrabold text-gray-900">{product.name}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{size}</p>
          </div>
          <button
            type="button"
            onClick={handleToggleFav}
            className="w-11 h-11 rounded-2xl border border-gray-200 flex items-center justify-center hover:bg-gray-50"
          >
            {isFav ? <FaHeart className="text-red-500 text-lg" /> : <FiHeart className="text-gray-500 text-lg" />}
          </button>
        </div>

        {/* Quantity Selector + Price */}
        <div className="flex items-center justify-between py-3 border-y border-gray-100">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50"
            >
              <FiMinus />
            </button>
            <span className="text-lg font-bold w-6 text-center">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
              className="w-10 h-10 rounded-xl border border-green-200 bg-green-50 text-green-700 flex items-center justify-center hover:bg-green-100"
            >
              <FiPlus />
            </button>
          </div>

          <div className="text-right">
            <span className="text-2xl font-extrabold text-gray-900">₹{product.price * qty}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="block text-xs text-gray-400 line-through">
                MRP ₹{product.mrp * qty}
              </span>
            )}
          </div>
        </div>

        {/* Product Details */}
        <div>
          <h2 className="font-bold text-gray-900 mb-1.5">Product Detail</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            {product.description || "Fresh quality Indian Kirana grocery item sourced from trusted local vendors."}
          </p>
        </div>

        <div className="flex items-center justify-between bg-gray-50 rounded-2xl p-4">
          <span className="text-sm font-semibold text-gray-700">Availability</span>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              outOfStock ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
            }`}
          >
            {outOfStock ? "Out of Stock" : `In Stock (${product.stock} available)`}
          </span>
        </div>

        <button
          type="button"
          disabled={outOfStock || adding}
          onClick={handleAddToBasket}
          className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2 shadow-lg shadow-green-200"
        >
          <FiShoppingBag />
          {outOfStock ? "Out of Stock" : adding ? "Adding..." : `Add To Basket — ₹${product.price * qty}`}
        </button>
      </div>
    </div>
  );
}

