import { useEffect, useState } from "react";
import { FaDownload, FaFileContract } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import { downloadContractPdf, getContracts } from "../../services/contractService";

const STATUS_STYLES = {
  DRAFT:     "bg-gray-100 text-gray-600",
  GENERATED: "bg-blue-100 text-blue-700",
  SENT:      "bg-yellow-100 text-yellow-700",
  SIGNED:    "bg-green-100 text-green-700",
};
const STATUS_LABELS = {
  DRAFT: "Borrador", GENERATED: "Generado", SENT: "Enviado", SIGNED: "Firmado",
};

function Contracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    document.title = "Contratos";
    getContracts()
      .then((res) => setContracts(res.data))
      .catch(() => toast.error("Error cargando contratos"))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (contract) => {
    setDownloading(contract.id);
    try {
      const blob = await downloadContractPdf(contract.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `contrato-${contract.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Error descargando PDF");
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 mt-14">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Contratos</h1>
        <Link
          to="/contracts/templates"
          className="text-sm text-indigo-600 hover:underline"
        >
          Gestionar plantillas →
        </Link>
      </div>

      {loading ? (
        <Loader />
      ) : contracts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FaFileContract className="mx-auto text-5xl opacity-20 mb-4" />
          <p className="italic">Aún no hay contratos generados.</p>
          <p className="text-sm mt-1">Ve al detalle de un lead y usa el botón <strong>Generar contrato</strong>.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
              <tr>
                {["ID", "Lead ID", "Plantilla", "Estado", "Creado", "PDF"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {contracts.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-700">#{c.id}</td>
                  <td className="px-4 py-3">
                    <Link to={`/leads/${c.leadId}`} className="text-indigo-600 hover:underline">
                      Lead #{c.leadId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{c.templateId ? `Plantilla #${c.templateId}` : "Por defecto"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${STATUS_STYLES[c.status] ?? "bg-gray-100"}`}>
                      {STATUS_LABELS[c.status] ?? c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(c.createdAt).toLocaleDateString("es-ES")}
                  </td>
                  <td className="px-4 py-3">
                    {c.pdfUrl ? (
                      <button
                        onClick={() => handleDownload(c)}
                        disabled={downloading === c.id}
                        className="flex items-center gap-1 cursor-pointer text-xs text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                      >
                        <FaDownload size={11} />
                        {downloading === c.id ? "…" : "PDF"}
                      </button>
                    ) : (
                      <span className="text-xs text-gray-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Contracts;
