import { Link } from "react-router-dom";
import ScoreBadge from "../ScoreBadge";

const BORDER = {
  NEW:         "border-l-slate-300",
  CONTACTED:   "border-l-blue-400",
  QUALIFIED:   "border-l-indigo-500",
  PROPOSAL:    "border-l-amber-400",
  NEGOTIATION: "border-l-orange-400",
  CLOSED_WON:  "border-l-emerald-500",
  CLOSED_LOST: "border-l-red-400",
};

function LeadCard({ lead, onDragStart }) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart?.(e, lead)}
      className={`bg-white border border-slate-200 border-l-4 ${BORDER[lead.stage] ?? "border-l-slate-300"} rounded-xl p-3 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-shadow select-none`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <Link
          to={`/leads/${lead.id}`}
          className="font-semibold text-sm text-slate-800 hover:text-indigo-600 leading-tight line-clamp-1"
        >
          {lead.fullName}
        </Link>
        <ScoreBadge score={lead.score} />
      </div>
      {lead.company && (
        <p className="text-xs text-slate-500 truncate">{lead.company}</p>
      )}
      <div className="flex items-center justify-between mt-2.5">
        <span className="text-xs text-slate-400">
          {new Date(lead.createdAt).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
        </span>
        {lead.activities?.length > 0 && (
          <span className="text-xs bg-indigo-50 text-indigo-500 font-medium px-1.5 py-0.5 rounded-full">
            {lead.activities.length}
          </span>
        )}
      </div>
    </div>
  );
}

export default LeadCard;
