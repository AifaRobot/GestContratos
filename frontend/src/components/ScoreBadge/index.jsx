function ScoreBadge({ score }) {
  if (score === null || score === undefined) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-400">
        —
      </span>
    );
  }

  const s = Math.round(score);
  const [bg, text] =
    s >= 70 ? ["bg-emerald-100", "text-emerald-700"] :
    s >= 40 ? ["bg-amber-100",   "text-amber-700"]   :
              ["bg-red-100",     "text-red-600"];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${bg} ${text}`}>
      {s}%
    </span>
  );
}

export default ScoreBadge;
