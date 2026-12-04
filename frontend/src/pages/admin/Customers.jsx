import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiSearch, FiTrash2, FiSlash, FiUsers } from "react-icons/fi";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
  const [busy,      setBusy]      = useState({});

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await API.get("/admin/customers");
      setCustomers(res.data);
    } catch { toast.error("Unable to load customers"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const toggleBlock = async (id) => {
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      const res = await API.put(`/admin/customer/block/${id}`);
      toast.success(res.data.message);
      fetchCustomers();
    } catch { toast.error("Error updating customer"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const deleteCustomer = async (id) => {
    if (!window.confirm("Delete this customer? This cannot be undone.")) return;
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.delete(`/admin/customer/${id}`);
      toast.success("Customer deleted");
      fetchCustomers();
    } catch { toast.error("Delete failed"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
        <p className="text-gray-500 text-sm mt-1">{customers.length} registered customers</p>
      </div>

      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="form-input pl-9"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <FiUsers className="text-gray-300 text-5xl mb-3" />
              <h3 className="text-lg font-bold text-gray-600">{search ? "No matching customers" : "No customers yet"}</h3>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Customer</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Phone</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden sm:table-cell">Joined</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div>
                        <p className="font-semibold text-gray-800">{c.name}</p>
                        <p className="text-xs text-gray-400">{c.email}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-600 hidden md:table-cell">{c.phone}</td>
                    <td className="px-5 py-3 text-gray-400 text-xs hidden sm:table-cell">
                      {new Date(c.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`badge-status text-xs ${c.blocked ? "bg-red-100 text-red-700 border border-red-200" : "bg-green-100 text-green-700 border border-green-200"}`}>
                        {c.blocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleBlock(c._id)}
                          disabled={busy[c._id]}
                          className={`text-xs font-medium px-2.5 py-1.5 rounded-lg transition disabled:opacity-50 ${
                            c.blocked
                              ? "bg-green-50 text-green-700 hover:bg-green-100"
                              : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                          }`}
                          title={c.blocked ? "Unblock" : "Block"}
                        >
                          <FiSlash size={13} />
                        </button>
                        <button
                          onClick={() => deleteCustomer(c._id)}
                          disabled={busy[c._id]}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                          title="Delete"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
