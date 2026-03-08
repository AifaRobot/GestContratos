import LeadCard from "../LeadCard";

const LABELS = {
  NEW: "Nuevo", CONTACTED: "Contactado", QUALIFIED: "Calificado",
  PROPOSAL: "Propuesta", NEGOTIATION: "Negociación",
  CLOSED_WON: "Ganado", CLOSED_LOST: "Perdido",
};

const HEADER = {
  NEW:         "bg-slate-100  text-slate-600",
  CONTACTED:   "bg-blue-50    text-blue-700",
  QUALIFIED:   "bg-indigo-50  text-indigo-700",
  PROPOSAL:    "bg-amber-50   text-amber-700",
  NEGOTIATION: "bg-orange-50  text-orange-700",
  CLOSED_WON:  "bg-emerald-50 text-emerald-700",
  CLOSED_LOST: "bg-red-50     text-red-600",
};

const BADGE = {
  NEW:         "bg-slate-200  text-slate-600",
  CONTACTED:   "bg-blue-100   text-blue-700",
  QUALIFIED:   "bg-indigo-100 text-indigo-700",
  PROPOSAL:    "bg-amber-100  text-amber-700",
  NEGOTIATION: "bg-orange-100 text-orange-700",
  CLOSED_WON:  "bg-emerald-100 text-emerald-700",
  CLOSED_LOST: "bg-red-100    text-red-600",
};

function KanbanColumn({ stage, leads, onDragStart, onDragOver, onDrop }) {
  return (
    <div
      className="flex flex-col w-52 min-w-[13rem] bg-slate-50 rounded-2xl border border-slate-200"
      onDragOver={(e) => { e.preventDefault(); onDragOver?.(e, stage); }}
      onDrop={(e) => onDrop?.(e, stage)}
    >
      <div className={`flex items-center justify-between px-3 py-2.5 rounded-t-2xl ${HEADER[stage]}`}>
        <span className="text-xs font-semibold tracking-wide">{LABELS[stage] ?? stage}</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${BADGE[stage]}`}>
          {leads.length}
        </span>
      </div>

      <div className="flex flex-col gap-2 p-2 min-h-[3rem] flex-1">
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} onDragStart={onDragStart} />
        ))}
      </div>
    </div>
  );
}

export default KanbanColumn;
