import { useEffect, useState, useCallback } from "react";
import API from "../../utils/api";
import { toast } from "react-hot-toast";
import { FiSearch, FiUserPlus, FiTrash2, FiSlash, FiTruck } from "react-icons/fi";

export default function DeliveryAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState({});
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchAgents = useCallback(async () => {
    try {
      const res = await API.get("/admin/delivery-agents");
      setAgents(res.data);
    } catch { toast.error("Unable to load delivery agents"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAgents(); }, [fetchAgents]);

  const addAgent = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.password) {
      toast.error("All fields required"); return;
    }
    setSubmitting(true);
    try {
      await API.post("/admin/delivery-agents", form);
      toast.success("Delivery agent added!");
      setForm({ name: "", email: "", phone: "", password: "" });
      setShowForm(false);
      fetchAgents();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to add agent"); }
    finally { setSubmitting(false); }
  };

  const toggleBlock = async (id) => {
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      const res = await API.put(`/admin/delivery-agents/block/${id}`);
      toast.success(res.data.message);
      fetchAgents();
    } catch { toast.error("Update failed"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const deleteAgent = async (id) => {
    if (!window.confirm("Remove this delivery agent?")) return;
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await API.delete(`/admin/delivery-agents/${id}`);
      toast.success("Agent removed");
      fetchAgents();
    } catch { toast.error("Delete failed"); }
    finally { setBusy((b) => ({ ...b, [id]: false })); }
  };

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Delivery Agents</h1>
          <p className="text-gray-500 text-sm mt-1">{agents.length} agents registered</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2.5 rounded-xl hover:bg-purple-700 text-sm font-semibold transition"
        >
          <FiUserPlus size={15} /> Add Agent
        </button>
      </div>

      {/* Add Agent Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6 animate-fadeIn">
          <h3 className="font-bold text-gray-800 mb-4">New Delivery Agent</h3>
          <form onSubmit={addAgent} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { key: "name",     placeholder: "Full Name",  type: "text" },
              { key: "email",    placeholder: "Email",      type: "email" },
              { key: "phone",    placeholder: "Phone",      type: "tel" },
              { key: "password", placeholder: "Password",   type: "password" },
            ].map(({ key, placeholder, type }) => (
              <input
                key={key}
                type={type}
                placeholder={placeholder}
                className="form-input"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            ))}
            <div className="sm:col-span-2 flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary px-6"
              >
                {submitting ? "Adding..." : "Add Agent"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary px-4">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="relative mb-6 max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="form-input pl-9"
          placeholder="Search agents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <FiTruck className="text-gray-300 text-5xl mb-3" />
              <h3 className="text-lg font-bold text-gray-600">{search ? "No matching agents" : "No agents registered"}</h3>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Agent</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Phone</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((a) => (
                  <tr key={a._id} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gray-800">{a.name}</p>
                      <p className="text-xs text-gray-400">{a.email}</p>
                    </td>
                    <td className="px-5 py-3 text-gray-600 hidden md:table-cell">{a.phone}</td>
                    <td className="px-5 py-3">
                      <span className={`badge-status text-xs ${a.blocked ? "bg-red-100 text-red-700 border border-red-200" : "bg-green-100 text-green-700 border border-green-200"}`}>
                        {a.blocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleBlock(a._id)}
                          disabled={busy[a._id]}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition disabled:opacity-50"
                          title={a.blocked ? "Unblock" : "Block"}
                        >
                          <FiSlash size={13} />
                        </button>
                        <button
                          onClick={() => deleteAgent(a._id)}
                          disabled={busy[a._id]}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition disabled:opacity-50"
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
