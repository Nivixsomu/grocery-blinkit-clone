import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiImage, FiArrowLeft } from "react-icons/fi";

const CATEGORIES = [
  "Staples", "Atta, Rice & Dal", "Edible Oil & Ghee",
  "Packaged Food", "Beverages", "Personal Care", "Household & Cleaning",
  "Vegetables", "Fruits", "Dairy", "Grains", "Bakery", "Snacks"
];

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category: CATEGORIES[0],
    image: "",
    description: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    API.get("/products/vendor")
      .then((res) => {
        const found = res.data.find((p) => p._id === id);
        if (found) {
          setForm({
            name: found.name || "",
            price: found.price || "",
            stock: found.stock || "",
            category: found.category || CATEGORIES[0],
            image: found.image || "",
            description: found.description || "",
          });
        } else {
          toast.error("Product not found in your inventory");
          navigate("/vendor/products");
        }
      })
      .catch(() => {
        toast.error("Failed to load product details");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || form.stock === "") {
      toast.error("Name, price, and stock are required");
      return;
    }
    setSaving(true);
    try {
      await API.put(`/products/${id}`, {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      toast.success("Product updated successfully");
      navigate("/vendor/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating product");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl animate-pulse space-y-4">
        <div className="skeleton h-8 w-48 rounded-xl" />
        <div className="skeleton h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate("/vendor/products")}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition mb-2"
          >
            <FiArrowLeft size={14} /> Back to Products
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
          <p className="text-gray-500 text-sm mt-0.5">Update product pricing, stock, category, or photo.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <form onSubmit={submit} className="space-y-5">
          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
            <input
              className="form-input"
              placeholder="Product Name"
              value={form.name}
              onChange={update("name")}
              required
            />
          </div>

          {/* Price & Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (₹) *</label>
              <input
                className="form-input"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={update("price")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock Quantity *</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.stock}
                onChange={update("stock")}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
            <select
              className="form-input"
              value={form.category}
              onChange={update("category")}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Product Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <span className="flex items-center gap-1.5"><FiImage size={14} /> Product Image</span>
            </label>
            <div className="space-y-2">
              <input
                className="form-input"
                placeholder="https://example.com/product-image.jpg or select file below"
                value={form.image}
                onChange={update("image")}
              />
              <div className="flex items-center gap-3">
                <label className="cursor-pointer text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-xl transition inline-block">
                  📁 Browse from computer...
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          toast.error("Image size must be under 5MB");
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => {
                          setForm((prev) => ({ ...prev, image: reader.result }));
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Clear Image
                  </button>
                )}
              </div>
            </div>

            {form.image && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={form.image}
                  alt="Preview"
                  className="w-20 h-20 object-contain rounded-xl border border-gray-100 bg-gray-50 shadow-xs"
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
                <span className="text-xs text-green-600 font-medium">✓ Image preview ready</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              className="form-input min-h-[80px] resize-y"
              placeholder="Product description (optional)"
              value={form.description}
              onChange={update("description")}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-8 flex items-center gap-2"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/vendor/products")}
              className="btn-secondary px-6"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
