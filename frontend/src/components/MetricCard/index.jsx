function MetricCard({ title, value, subtitle, icon, bg = "bg-indigo-50", iconColor = "text-indigo-600" }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
      {icon && (
        <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center text-xl ${iconColor} shrink-0`}>
          {icon}
        </div>
      )}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{title}</p>
        <p className={`text-2xl font-bold mt-0.5 ${iconColor}`}>{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

export default MetricCard;
