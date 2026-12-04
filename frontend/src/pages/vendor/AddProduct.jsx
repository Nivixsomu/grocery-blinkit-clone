import { useState } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiImage } from "react-icons/fi";

const CATEGORIES = [
  "Staples", "Atta, Rice & Dal", "Edible Oil & Ghee",
  "Packaged Food", "Beverages", "Personal Care", "Household & Cleaning",
];

export default function AddProduct() {
  const [form, setForm] = useState({
    name: "", price: "", stock: "",
    category: CATEGORIES[0], image: "", description: "",
  });
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) {
      toast.error("Name, price, and stock are required");
      return;
    }
    setLoading(true);
    try {
      await API.post("/products/add", { ...form, price: Number(form.price), stock: Number(form.stock) });
      toast.success("Product submitted for admin approval");
      setForm({ name: "", price: "", stock: "", category: CATEGORIES[0], image: "", description: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Error adding product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fadeIn max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        <p className="text-gray-500 text-sm mt-1">Products require admin approval before going live.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <form onSubmit={submit} className="space-y-5">
          {/* Product Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
            <input
              className="form-input"
              placeholder="e.g. Aashirvaad Atta 5kg"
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
                placeholder="e.g. 250"
                value={form.price}
                onChange={update("price")}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock *</label>
              <input
                className="form-input"
                type="number"
                min="0"
                placeholder="e.g. 50"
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
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Image URL or File Upload */}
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
              disabled={loading}
              className="btn-primary px-8 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Submitting...
                </>
              ) : "Submit for Approval"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
