import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import KanbanColumn from "../../components/KanbanColumn";
import Loader from "../../components/Loader";
import { getLeads, updateLeadStage } from "../../services/leadService";

const STAGES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];

function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const draggedLead = useRef(null);

  useEffect(() => {
    document.title = "Pipeline";
    getLeads({ limit: 100 })
      .then((res) => setLeads(res.data.leads))
      .catch(() => toast.error("Error cargando el pipeline"))
      .finally(() => setLoading(false));
  }, []);

  const handleDragStart = (e, lead) => {
    draggedLead.current = lead;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    const lead = draggedLead.current;
    if (!lead || lead.stage === targetStage) return;

    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, stage: targetStage } : l))
    );
    draggedLead.current = null;

    try {
      await updateLeadStage(lead.id, targetStage);
    } catch {
      toast.error("Error actualizando etapa");
      // Rollback
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, stage: lead.stage } : l))
      );
    }
  };

  const leadsByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = leads.filter((l) => l.stage === stage);
    return acc;
  }, {});

  if (loading) return <Loader />;

  return (
    <div className="mt-14 px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pipeline</h1>
        <span className="text-sm text-gray-400">{leads.length} leads en total</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 justify-center">
        {STAGES.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            leads={leadsByStage[stage] ?? []}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
          />
        ))}
      </div>
    </div>
  );
}

export default Pipeline;
