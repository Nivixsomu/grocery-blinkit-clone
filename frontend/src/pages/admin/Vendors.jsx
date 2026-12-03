import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiSearch, FiCheck, FiTrash2, FiUsers } from "react-icons/fi";

function Badge({ approved }) {
  return (
    <span className={`badge-status text-xs ${approved ? "bg-green-100 text-green-700 border border-green-200" : "bg-amber-100 text-amber-700 border border-amber-200"}`}>
      {approved ? "✓ Approved" : "⏳ Pending"}
    </span>
  );
}

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [busy,    setBusy]    = useState({});

  const fetchVendors = useCallback(async () => {
    try {
      const res = await API.get("/admin/vendors");
      setVendors(res.data);
    } catch { toast.error("Unable to load vendors"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchVendors(); }, [fetchVendors]);

  const approveVendor = async (id) => {
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.put(`/admin/vendor/approve/${id}`);
      toast.success("Vendor approved");
      fetchVendors();
    } catch { toast.error("Error approving vendor"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const removeVendor = async (id) => {
    if (!window.confirm("Remove this vendor? This cannot be undone.")) return;
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.delete(`/admin/vendor/${id}`);
      toast.success("Vendor removed");
      fetchVendors();
    } catch { toast.error("Error removing vendor"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const filtered = vendors.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Management</h1>
          <p className="text-gray-500 text-sm mt-1">{vendors.length} total vendors</p>
        </div>
      </div>

      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="form-input pl-9"
          placeholder="Search vendors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map((i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <FiUsers className="text-gray-300 text-5xl mb-3" />
          <h3 className="text-lg font-bold text-gray-600">{search ? "No matching vendors" : "No vendors found"}</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((v) => (
            <div key={v._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-800 truncate">{v.name}</h3>
                  <p className="text-sm text-gray-500 truncate">📧 {v.email}</p>
                  <p className="text-sm text-gray-500">📞 {v.phone}</p>
                </div>
                <Badge approved={v.approved} />
              </div>
              <p className="text-xs text-gray-400 mb-3">
                Joined: {new Date(v.createdAt).toLocaleDateString("en-IN")}
              </p>
              <div className="flex gap-2">
                {!v.approved && (
                  <button
                    onClick={() => approveVendor(v._id)}
                    disabled={busy[v._id]}
                    className="flex items-center gap-1.5 bg-green-600 text-white text-xs font-semibold px-3 py-2 rounded-xl hover:bg-green-700 disabled:opacity-50 transition"
                  >
                    <FiCheck size={13} /> Approve
                  </button>
                )}
                <button
                  onClick={() => removeVendor(v._id)}
                  disabled={busy[v._id]}
                  className="flex items-center gap-1.5 bg-red-50 text-red-600 text-xs font-semibold px-3 py-2 rounded-xl hover:bg-red-100 disabled:opacity-50 transition"
                >
                  <FiTrash2 size={13} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
