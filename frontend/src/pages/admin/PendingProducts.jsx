import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiSearch, FiCheck, FiX, FiPackage } from "react-icons/fi";

export default function PendingProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [busy, setBusy]         = useState({});

  const fetchPending = useCallback(async () => {
    try {
      const res = await API.get("/products/all");
      setProducts(res.data.filter((p) => !p.approved));
    } catch { toast.error("Unable to load pending products"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  const approveProduct = async (id) => {
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.put(`/products/approve/${id}`);
      toast.success("Product approved!");
      fetchPending();
    } catch { toast.error("Error approving product"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const rejectProduct = async (id) => {
    if (!window.confirm("Reject and delete this product?")) return;
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.delete(`/products/${id}`);
      toast.success("Product rejected & deleted");
      fetchPending();
    } catch { toast.error("Error rejecting product"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pending Products</h1>
          <p className="text-gray-500 text-sm mt-1">{products.length} product{products.length !== 1 ? "s" : ""} awaiting review</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          className="form-input pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <FiPackage className="text-green-500 text-2xl" />
          </div>
          <h3 className="text-lg font-bold text-gray-700 mb-1">
            {search ? "No matching products" : "All caught up!"}
          </h3>
          <p className="text-gray-400 text-sm">
            {search ? "Try a different search" : "No pending products to review."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-4 items-start">
              <img
                src={p.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80"}
                alt={p.name}
                className="w-20 h-20 rounded-xl object-contain bg-gray-50 flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80";
                }}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-800 truncate">{p.name}</h3>
                <p className="text-xs text-purple-600 font-medium mt-0.5">{p.category}</p>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{p.description}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="font-bold text-green-600">₹{p.price}</span>
                  <span className="text-xs text-gray-400">Stock: {p.stock}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 flex-shrink-0">
                <button
                  onClick={() => approveProduct(p._id)}
                  disabled={busy[p._id]}
                  className="flex items-center gap-1.5 bg-green-600 text-white text-xs font-semibold px-3 py-2 rounded-xl hover:bg-green-700 disabled:opacity-50 transition"
                >
                  <FiCheck size={13} /> Approve
                </button>
                <button
                  onClick={() => rejectProduct(p._id)}
                  disabled={busy[p._id]}
                  className="flex items-center gap-1.5 bg-red-50 text-red-600 text-xs font-semibold px-3 py-2 rounded-xl hover:bg-red-100 disabled:opacity-50 transition"
                >
                  <FiX size={13} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
