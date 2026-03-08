import { useEffect, useState } from "react";
import { FaFileContract, FaFunnelDollar, FaUserPlus, FaUsers } from "react-icons/fa";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";
import MetricCard from "../../components/MetricCard";
import ScoreBadge from "../../components/ScoreBadge";
import { getLeads } from "../../services/leadService";

const STAGES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];
const STAGE_LABELS = {
  NEW: "Nuevo", CONTACTED: "Contactado", QUALIFIED: "Calificado",
  PROPOSAL: "Propuesta", NEGOTIATION: "Negociación",
  CLOSED_WON: "Ganado", CLOSED_LOST: "Perdido",
};

function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Dashboard";
    getLeads({ limit: 100 })
      .then((res) => setLeads(res.data.leads))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const total = leads.length;
  const won = leads.filter((l) => l.stage === "CLOSED_WON").length;
  const active = leads.filter((l) => !["CLOSED_WON", "CLOSED_LOST"].includes(l.stage)).length;
  const conversionRate = total > 0 ? Math.round((won / total) * 100) : 0;

  const countByStage = STAGES.reduce((acc, s) => {
    acc[s] = leads.filter((l) => l.stage === s).length;
    return acc;
  }, {});

  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 mt-14">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {/* Métricas principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <MetricCard title="Total Leads" value={total} icon={<FaUsers />} colorClass="text-indigo-600" />
        <MetricCard title="Activos" value={active} icon={<FaFunnelDollar />} colorClass="text-blue-600" />
        <MetricCard title="Ganados" value={won} icon={<FaFileContract />} colorClass="text-green-600" />
        <MetricCard title="Conversión" value={`${conversionRate}%`} icon={<FaUserPlus />} colorClass="text-orange-500" subtitle={`${won} de ${total}`} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Funnel por etapa */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-4">Pipeline por etapa</h2>
          <div className="space-y-2">
            {STAGES.map((stage) => {
              const count = countByStage[stage] ?? 0;
              const pct = total > 0 ? (count / total) * 100 : 0;
              return (
                <div key={stage}>
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>{STAGE_LABELS[stage]}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leads recientes */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Leads recientes</h2>
            <Link to="/leads" className="text-xs text-indigo-500 hover:underline">Ver todos →</Link>
          </div>
          <div className="space-y-2">
            {recentLeads.map((lead) => (
              <Link
                key={lead.id}
                to={`/leads/${lead.id}`}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{lead.fullName}</p>
                  <p className="text-xs text-gray-400">{lead.company ?? "—"} · {STAGE_LABELS[lead.stage]}</p>
                </div>
                <ScoreBadge score={lead.score} />
              </Link>
            ))}
            {recentLeads.length === 0 && (
              <p className="text-sm text-gray-400 italic">No hay leads aún.</p>
            )}
          </div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/leads" style={{ color: 'white' }} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition">
          + Nuevo lead
        </Link>
        <Link to="/pipeline" className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition">
          Ver pipeline
        </Link>
        <Link to="/agent" className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition">
          Agente IA
        </Link>
        <Link to="/documents" className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition">
          Documentos
        </Link>
        <Link to="/contracts" className="px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition">
          Contratos
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
