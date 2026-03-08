const COLORS = {
  green: "bg-green-500 hover:bg-green-700",
  red:   "bg-red-500 hover:bg-red-700",
  blue:  "bg-blue-500 hover:bg-blue-700",
};

const IconButton = ({ color = "green", onClick, children, "aria-label": ariaLabel, className = "" }) => (
  <button
    className={`${COLORS[color]} m-1 text-white focus:outline-none p-2 rounded transition-colors duration-300 cursor-pointer ${className}`}
    onClick={onClick}
    aria-label={ariaLabel}
  >
    {children}
  </button>
);

export default IconButton;
