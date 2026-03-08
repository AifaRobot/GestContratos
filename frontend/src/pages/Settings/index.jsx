import { useEffect } from "react";
import { FaEnvelope, FaUser } from "react-icons/fa";
import { useAuthContext } from "../../context/AuthContext";

function Settings() {
  const { session } = useAuthContext();

  useEffect(() => { document.title = "Configuración · GestContratos"; }, []);

  const user = session?.user ?? {};

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 mt-14">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Configuración</h1>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Avatar banner */}
        <div className="h-20 bg-gradient-to-r from-indigo-500 to-violet-500" />
        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-8 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 border-4 border-white shadow flex items-center justify-center text-white text-xl font-bold">
              {user.username?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{user.username}</p>
              {user.isAdmin && (
                <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Admin</span>
              )}
            </div>
          </div>

          <dl className="space-y-4">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <FaUser className="text-slate-400 shrink-0" />
              <div>
                <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide">Usuario</dt>
                <dd className="text-sm font-medium text-slate-800 mt-0.5">{user.username ?? "—"}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <FaEnvelope className="text-slate-400 shrink-0" />
              <div>
                <dt className="text-xs text-slate-400 font-medium uppercase tracking-wide">Email</dt>
                <dd className="text-sm font-medium text-slate-800 mt-0.5">{user.email ?? "—"}</dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

export default Settings;
