import { useEffect, useState } from "react";
import { FaPlus, FaSearch, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import PaginationButtons from "../../components/PaginationButtons";
import ScoreBadge from "../../components/ScoreBadge";
import { createLead, deleteLead, getLeads } from "../../services/leadService";

const STAGES = ["", "NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];
const STAGE_LABELS = {
  "": "Todas las etapas", NEW: "Nuevo", CONTACTED: "Contactado", QUALIFIED: "Calificado",
  PROPOSAL: "Propuesta", NEGOTIATION: "Negociación", CLOSED_WON: "Ganado", CLOSED_LOST: "Perdido",
};

const EMPTY_FORM = { fullName: "", company: "", email: "", phone: "", notes: "" };

function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = "Leads";
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetchLeads();
  }, [debouncedSearch, stageFilter, currentPage]);

  const fetchLeads = () => {
    setLoading(true);
    const params = { page: currentPage, limit: 15 };
    if (debouncedSearch) params.search = debouncedSearch;
    if (stageFilter) params.stage = stageFilter;
    getLeads(params)
      .then((res) => {
        setLeads(res.data.leads);
        setTotalPages(res.data.pagination.pages);
      })
      .catch(() => toast.error("Error cargando leads"))
      .finally(() => setLoading(false));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    setSaving(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ""));
      const res = await createLead(payload);
      toast.success("Lead creado");
      setShowForm(false);
      setForm(EMPTY_FORM);
      fetchLeads();
    } catch {
      toast.error("Error creando lead");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este lead?")) return;
    try {
      await deleteLead(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
      toast.success("Lead eliminado");
    } catch {
      toast.error("Error eliminando lead");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 mt-14">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Leads</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition"
        >
          <FaPlus /> Nuevo lead
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[14rem]">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
          <input
            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="Buscar por nombre, empresa, email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <select
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={stageFilter}
          onChange={(e) => { setStageFilter(e.target.value); setCurrentPage(1); }}
        >
          {STAGES.map((s) => (
            <option key={s} value={s}>{STAGE_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Modal nuevo lead */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Nuevo lead</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { name: "fullName", label: "Nombre *", type: "text", required: true },
                { name: "company", label: "Empresa", type: "text" },
                { name: "email", label: "Email", type: "email" },
                { name: "phone", label: "Teléfono", type: "text" },
              ].map(({ name, label, type, required }) => (
                <div key={name}>
                  <label className="block text-xs text-gray-600 mb-1">{label}</label>
                  <input
                    type={type}
                    required={required}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    value={form[name]}
                    onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs text-gray-600 mb-1">Notas</label>
                <textarea
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="flex-1 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                  {saving ? "Guardando…" : "Crear lead"}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla */}
      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  {["Nombre", "Empresa", "Email", "Etapa", "Score", "Creado", ""].map((h) => (
                    <th key={h} className="px-4 py-3 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <Link to={`/leads/${lead.id}`} className="font-medium text-indigo-600 hover:underline">
                        {lead.fullName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{lead.company ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-500">{lead.email ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">
                        {STAGE_LABELS[lead.stage] ?? lead.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3"><ScoreBadge score={lead.score} /></td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(lead.createdAt).toLocaleDateString("es-ES")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(lead.id)}
                        className="text-red-400 hover:text-red-600 transition"
                        title="Eliminar"
                      >
                        <FaTrash size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-400 italic">
                      No se encontraron leads.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <PaginationButtons currentPage={currentPage} totalPages={totalPages} setCurrentPage={setCurrentPage} />
        </>
      )}
    </div>
  );
}

export default Leads;
