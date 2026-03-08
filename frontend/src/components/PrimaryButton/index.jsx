function PrimaryButton({ disabled, onClick, children, className, type = "button", variant = "primary" }) {
  const base = "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 cursor-pointer";

  const variants = {
    primary: disabled
      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
      : "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm",
    secondary: disabled
      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
      : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-slate-400 shadow-sm",
    danger: disabled
      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
      : "bg-red-500 text-white hover:bg-red-600 focus:ring-red-400 shadow-sm",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${variants[variant] ?? variants.primary} ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

export default PrimaryButton;
