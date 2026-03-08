import "./index.css";

function Loader({ fullscreen = true }) {
  return (
    <div className={`flex justify-center items-center ${fullscreen ? "fixed inset-0 bg-white/60 backdrop-blur-sm z-40" : "py-16"}`}>
      <span className="loader" />
    </div>
  );
}

export default Loader;
