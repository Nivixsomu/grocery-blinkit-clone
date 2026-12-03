import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiSearch, FiEdit2, FiTrash2, FiPackage, FiPlusCircle } from "react-icons/fi";

export default function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [busy,     setBusy]     = useState({});

  const fetchProducts = useCallback(async () => {
    try {
      const res = await API.get("/products/vendor");
      setProducts(res.data);
    } catch { toast.error("Failed to load products"); }
    finally { setLoading(false); }
  }, []);

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.delete(`/products/${id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch { toast.error("Delete failed"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Products</h1>
          <p className="text-gray-500 text-sm mt-1">{products.length} products listed</p>
        </div>
        <Link
          to="/vendor/add-product"
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl hover:bg-green-700 text-sm font-semibold transition"
        >
          <FiPlusCircle size={15} /> Add Product
        </Link>
      </div>

      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="form-input pl-9"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map((i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <FiPackage className="text-gray-300 text-5xl mb-3" />
          <h3 className="text-lg font-bold text-gray-600">{search ? "No matching products" : "No products yet"}</h3>
          <p className="text-gray-400 text-sm mt-1">
            {!search && "Add your first product to get started."}
          </p>
          {!search && (
            <Link to="/vendor/add-product" className="btn-primary mt-4 px-6">
              Add First Product
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow duration-200">
              {/* Image */}
              <div className="bg-gray-50 h-36 flex items-center justify-center relative">
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-32 w-full object-contain px-4"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80";
                    }}
                    loading="lazy"
                  />
                ) : (
                  <FiPackage className="text-gray-300 text-5xl" />
                )}
                {/* Approval badge */}
                <div className="absolute top-2 right-2">
                  <span className={`badge-status text-xs ${p.approved ? "bg-green-100 text-green-700 border border-green-200" : "bg-amber-100 text-amber-700 border border-amber-200"}`}>
                    {p.approved ? "✓ Approved" : "⏳ Pending"}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wider">{p.category}</p>
                <h3 className="font-bold text-gray-800 mt-0.5 truncate">{p.name}</h3>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-green-600 font-bold text-lg">₹{p.price}</span>
                  <span className={`text-xs font-medium ${p.stock <= 0 ? "text-red-500" : p.stock <= 5 ? "text-amber-500" : "text-gray-500"}`}>
                    Stock: {p.stock}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-3">
                  <Link
                    to={`/vendor/edit/${p._id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold py-2 rounded-xl transition"
                  >
                    <FiEdit2 size={13} /> Edit
                  </Link>
                  <button
                    onClick={() => deleteProduct(p._id)}
                    disabled={busy[p._id]}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold py-2 rounded-xl transition disabled:opacity-50"
                  >
                    <FiTrash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
