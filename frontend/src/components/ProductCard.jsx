import { Link } from "react-router-dom";
import { FiPlus, FiMinus, FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import { getProductFallback } from "../utils/productImages";

export function getProductSize(product) {
  if (!product) return "1 unit";
  if (product.unit) return product.unit;
  const name = product.name || "";
  const match = name.match(/(\d+\s*(?:kg|g|l|ml|litre|gm|packet|pack|piece|pcs|dozen|doz)\b)/i);
  if (match) return match[1];
  if (product.category?.includes("Oil") || product.category?.includes("Beverages")) return "1L";
  if (product.category?.includes("Atta") || product.category?.includes("Rice") || product.category?.includes("Dal")) return "1kg";
  if (product.category?.includes("Vegetables") || product.category?.includes("Fruits")) return "500g";
  return "1 Pack";
}

export default function ProductCard({
  product,
  cartQty = 0,
  onAdd,
  onRemove,
  isFav = false,
  onToggleFav,
}) {
  if (!product) return null;
  const outOfStock = product.stock <= 0;
  const size = getProductSize(product);

  const mrp = product.mrp && product.mrp > product.price
    ? product.mrp
    : product.price > 50
    ? Math.round(product.price * 1.12)
    : null;
  const discountPercent = mrp ? Math.round(((mrp - product.price) / mrp) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 p-3 flex flex-col justify-between group relative">
      {/* Image + Badges */}
      <div className="relative">
        <Link
          to={`/customer/product/${product._id}`}
          className="aspect-square w-full flex items-center justify-center rounded-xl bg-gray-50/90 overflow-hidden mb-2.5 p-2"
        >
          <img
            src={product.image || getProductFallback(product.category)}
            alt={product.name}
            className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getProductFallback(product.category);
            }}
          />
        </Link>

        {discountPercent > 0 && !outOfStock && (
          <span className="absolute top-2 left-2 bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            {discountPercent}% OFF
          </span>
        )}

        {onToggleFav && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFav(product._id);
            }}
            aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center hover:scale-110 transition"
          >
            {isFav ? (
              <FaHeart className="text-red-500 text-xs" />
            ) : (
              <FiHeart className="text-gray-400 text-xs" />
            )}
          </button>
        )}

        {outOfStock && (
          <span className="absolute bottom-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            Out of Stock
          </span>
        )}
      </div>

      {/* Info */}
      <Link to={`/customer/product/${product._id}`} className="flex-1 flex flex-col">
        {product.brand && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-green-700 mb-0.5">
            {product.brand}
          </span>
        )}
        <h3 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 min-h-[2.4rem]">
          {product.name}
        </h3>
        <p className="text-xs text-gray-400 font-medium mt-1 mb-2">{size}</p>
      </Link>

      {/* Price & Add Button */}
      <div className="flex items-center justify-between gap-1 pt-2 border-t border-gray-50 mt-auto">
        <div className="flex items-baseline gap-1.5">
          <span className="text-base font-bold text-gray-900">₹{product.price}</span>
          {mrp && <span className="text-xs text-gray-400 line-through">₹{mrp}</span>}
        </div>

        {outOfStock ? (
          <button
            disabled
            className="text-xs bg-gray-100 text-gray-400 px-3 py-1.5 rounded-xl cursor-not-allowed font-medium"
          >
            Sold Out
          </button>
        ) : cartQty === 0 ? (
          <button
            type="button"
            onClick={() => onAdd(product._id)}
            className="w-9 h-9 flex items-center justify-center bg-green-600 hover:bg-green-700 active:scale-95 text-white rounded-xl transition shadow-sm"
            aria-label={`Add ${product.name} to cart`}
          >
            <FiPlus size={18} />
          </button>
        ) : (
          <div className="flex items-center gap-1 bg-green-600 text-white rounded-xl px-1.5 py-1 shadow-sm">
            <button
              type="button"
              onClick={() => onRemove(product._id)}
              className="hover:bg-green-700 rounded-lg p-1 transition active:scale-90"
              title="Remove one"
            >
              <FiMinus size={12} />
            </button>
            <span className="text-xs font-bold w-4 text-center select-none">{cartQty}</span>
            <button
              type="button"
              onClick={() => onAdd(product._id)}
              className="hover:bg-green-700 rounded-lg p-1 transition active:scale-90"
              title="Add one"
            >
              <FiPlus size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
