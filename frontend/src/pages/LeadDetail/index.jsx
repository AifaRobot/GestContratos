import { useEffect, useState } from "react";
import { FaBolt, FaFileContract, FaPlus } from "react-icons/fa";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ActivityTimeline from "../../components/ActivityTimeline";
import Loader from "../../components/Loader";
import ScoreBadge from "../../components/ScoreBadge";
import { generateContract, getTemplates } from "../../services/contractService";
import { addActivity, getLead, updateLead } from "../../services/leadService";
import { scoreLead } from "../../services/scoringService";

const STAGES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];
const STAGE_LABELS = {
  NEW: "Nuevo", CONTACTED: "Contactado", QUALIFIED: "Calificado",
  PROPOSAL: "Propuesta", NEGOTIATION: "Negociación", CLOSED_WON: "Ganado", CLOSED_LOST: "Perdido",
};
const ACTIVITY_TYPES = ["NOTE", "CALL", "EMAIL", "MEETING"];

function LeadDetail() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scoring, setScoring] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [activityForm, setActivityForm] = useState({ type: "NOTE", content: "" });
  const [savingActivity, setSavingActivity] = useState(false);
  const [editNotes, setEditNotes] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetchLead();
    getTemplates().then((res) => {
      setTemplates(res.data ?? []);
      if (res.data?.length > 0) setSelectedTemplate(res.data[0].id);
    }).catch(() => {});
  }, [id]);

  const fetchLead = () => {
    setLoading(true);
    getLead(id)
      .then((res) => {
        setLead(res.data);
        setNotes(res.data.notes ?? "");
        document.title = res.data.fullName;
      })
      .catch(() => toast.error("Lead no encontrado"))
      .finally(() => setLoading(false));
  };

  const handleScore = async () => {
    setScoring(true);
    try {
      const res = await scoreLead(id);
      toast.success(`Score actualizado: ${res.data.score}%`);
      setLead((prev) => ({ ...prev, score: res.data.score, scoreReason: res.data.reason }));
    } catch {
      toast.error("Error calculando score");
    } finally {
      setScoring(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await generateContract(id, selectedTemplate || undefined);
      toast.success("Contrato generado. Disponible en Contratos.");
    } catch {
      toast.error("Error generando contrato");
    } finally {
      setGenerating(false);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!activityForm.content.trim()) return;
    setSavingActivity(true);
    try {
      const res = await addActivity(id, activityForm);
      setLead((prev) => ({
        ...prev,
        activities: [res.data, ...(prev.activities ?? [])],
      }));
      setActivityForm({ type: "NOTE", content: "" });
      toast.success("Actividad registrada");
    } catch {
      toast.error("Error registrando actividad");
    } finally {
      setSavingActivity(false);
    }
  };

  const handleSaveNotes = async () => {
    try {
      await updateLead(id, { notes });
      setLead((prev) => ({ ...prev, notes }));
      setEditNotes(false);
      toast.success("Notas guardadas");
    } catch {
      toast.error("Error guardando notas");
    }
  };

  if (loading) return <Loader />;
  if (!lead) return <div className="mt-20 text-center text-gray-400">Lead no encontrado</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 mt-14">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{lead.fullName}</h1>
          {lead.company && <p className="text-gray-500 text-sm">{lead.company}</p>}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-medium">
              {STAGE_LABELS[lead.stage]}
            </span>
            <ScoreBadge score={lead.score} />
          </div>
          {lead.scoreReason && (
            <p className="text-xs text-gray-400 mt-1 italic">{lead.scoreReason}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleScore}
            disabled={scoring}
            className="flex items-center cursor-pointer gap-2 px-3 py-2 bg-yellow-400 hover:bg-yellow-500 text-white text-sm rounded-lg disabled:opacity-50 transition"
          >
            <FaBolt /> {scoring ? "Calculando…" : "Score IA"}
          </button>
          <div className="flex items-center gap-1">
            {templates.length > 1 && (
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            )}
            <button
              onClick={handleGenerate}
              disabled={generating || templates.length === 0}
              className="flex items-center cursor-pointer gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg disabled:opacity-50 transition"
            >
              <FaFileContract /> {generating ? "Generando…" : "Generar contrato"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Info del lead */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Datos de contacto</h2>
          <dl className="space-y-2 text-sm">
            {[
              ["Email", lead.email],
              ["Teléfono", lead.phone],
              ["Empresa", lead.company],
              ["Creado", new Date(lead.createdAt).toLocaleDateString("es-ES")],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="text-gray-400 w-24 shrink-0">{label}</dt>
                <dd className="text-gray-700">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>

          {/* Notas */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-gray-500 uppercase">Notas</span>
              {!editNotes && (
                <button onClick={() => setEditNotes(true)} className="text-xs text-indigo-500 hover:underline">
                  Editar
                </button>
              )}
            </div>
            {editNotes ? (
              <>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex gap-2 mt-1">
                  <button onClick={handleSaveNotes} className="text-xs px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                    Guardar
                  </button>
                  <button onClick={() => { setEditNotes(false); setNotes(lead.notes ?? ""); }} className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-600 whitespace-pre-line">{notes || <span className="italic text-gray-400">Sin notas</span>}</p>
            )}
          </div>
        </div>

        {/* Actividades */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Actividades</h2>

          {/* Formulario nueva actividad */}
          <form onSubmit={handleAddActivity} className="mb-4 space-y-2">
            <div className="flex gap-2">
              <select
                className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={activityForm.type}
                onChange={(e) => setActivityForm({ ...activityForm, type: e.target.value })}
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Descripción de la actividad…"
                value={activityForm.content}
                onChange={(e) => setActivityForm({ ...activityForm, content: e.target.value })}
              />
              <button
                type="submit"
                disabled={savingActivity}
                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                <FaPlus />
              </button>
            </div>
          </form>

          <ActivityTimeline activities={lead.activities ?? []} />
        </div>
      </div>
    </div>
  );
}

export default LeadDetail;
