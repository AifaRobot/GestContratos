const ICONS = {
  NOTE:         { icon: "📝", bg: "bg-slate-100",  text: "text-slate-600"  },
  CALL:         { icon: "📞", bg: "bg-blue-100",   text: "text-blue-700"   },
  EMAIL:        { icon: "✉️", bg: "bg-indigo-100", text: "text-indigo-700" },
  MEETING:      { icon: "🤝", bg: "bg-emerald-100", text: "text-emerald-700" },
  STAGE_CHANGE: { icon: "🔄", bg: "bg-amber-100",  text: "text-amber-700"  },
};

function ActivityTimeline({ activities = [] }) {
  if (activities.length === 0) {
    return (
      <p className="text-sm text-slate-400 italic py-4 text-center">
        Sin actividades registradas.
      </p>
    );
  }

  return (
    <ol className="relative border-l-2 border-slate-100 space-y-5 pl-5">
      {activities.map((a) => {
        const config = ICONS[a.type] ?? ICONS.NOTE;
        return (
          <li key={a.id} className="relative">
            <span className="absolute -left-[1.6rem] top-0.5 text-base">{config.icon}</span>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.bg} ${config.text}`}>
                {a.type}
              </span>
              <time className="text-xs text-slate-400">
                {new Date(a.createdAt).toLocaleString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
              </time>
            </div>
            <p className="text-sm text-slate-700">{a.content}</p>
          </li>
        );
      })}
    </ol>
  );
}

export default ActivityTimeline;
