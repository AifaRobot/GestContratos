import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import { createTemplate, getTemplates, updateTemplate } from "../../services/contractService";

const PLACEHOLDER_HELP = "Puedes usar: {{lead.fullName}}, {{lead.company}}, {{lead.email}}, {{lead.phone}}, {{fecha}}, {{year}}";

const EMPTY_FORM = { name: "", description: "", content: "" };

function ContractTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // template id being edited
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = "Plantillas";
    fetchTemplates();
  }, []);

  const fetchTemplates = () => {
    setLoading(true);
    getTemplates()
      .then((res) => setTemplates(res.data))
      .catch(() => toast.error("Error cargando plantillas"))
      .finally(() => setLoading(false));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (tpl) => {
    setEditing(tpl.id);
    setForm({ name: tpl.name, description: tpl.description ?? "", content: tpl.content });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.content.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const res = await updateTemplate(editing, form);
        setTemplates((prev) => prev.map((t) => (t.id === editing ? res.data : t)));
        toast.success("Plantilla actualizada");
      } else {
        const res = await createTemplate(form);
        setTemplates((prev) => [res.data, ...prev]);
        toast.success("Plantilla creada");
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
    } catch {
      toast.error("Error guardando plantilla");
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (tpl) => {
    try {
      const res = await updateTemplate(tpl.id, { isActive: false });
      setTemplates((prev) => prev.filter((t) => t.id !== tpl.id));
      toast.success("Plantilla desactivada");
    } catch {
      toast.error("Error");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 mt-14">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Plantillas de contratos</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition"
        >
          <FaPlus /> Nueva plantilla
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-6">{PLACEHOLDER_HELP}</p>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              {editing ? "Editar plantilla" : "Nueva plantilla"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Nombre *</label>
                <input
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Descripción</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Contenido * <span className="text-gray-400">(usar {`{{lead.fullName}}`} etc.)</span>
                </label>
                <textarea
                  required
                  rows={14}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="CONTRATO DE SERVICIOS&#10;&#10;Cliente: {{lead.fullName}}&#10;Empresa: {{lead.company}}&#10;Fecha: {{fecha}}"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="flex-1 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                  {saving ? "Guardando…" : editing ? "Actualizar" : "Crear plantilla"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <Loader />
      ) : templates.length === 0 ? (
        <p className="text-center py-12 text-gray-400 italic">No hay plantillas activas. Crea la primera.</p>
      ) : (
        <div className="space-y-3">
          {templates.map((tpl) => (
            <div key={tpl.id} className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{tpl.name}</h3>
                  {tpl.description && <p className="text-sm text-gray-500 mt-0.5">{tpl.description}</p>}
                  <p className="text-xs text-gray-400 mt-1">
                    Creado {new Date(tpl.createdAt).toLocaleDateString("es-ES")}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEdit(tpl)}
                    className="text-xs px-3 py-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeactivate(tpl)}
                    className="text-xs px-3 py-1.5 border border-red-200 rounded-lg text-red-500 hover:bg-red-50 transition"
                  >
                    Desactivar
                  </button>
                </div>
              </div>
              <pre className="mt-3 text-xs text-gray-500 bg-gray-50 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap max-h-32 overflow-y-auto border border-gray-100">
                {tpl.content.slice(0, 300)}{tpl.content.length > 300 ? "…" : ""}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ContractTemplates;
