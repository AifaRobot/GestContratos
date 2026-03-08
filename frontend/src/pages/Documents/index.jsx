import { useEffect, useRef, useState } from "react";
import { FaCloudUploadAlt, FaFileAlt, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import { deleteDocument, getDocuments, uploadDocument } from "../../services/documentService";

const STATUS_STYLES = {
  PENDING:    "bg-gray-100 text-gray-500",
  PROCESSING: "bg-yellow-100 text-yellow-700",
  READY:      "bg-green-100 text-green-700",
  ERROR:      "bg-red-100 text-red-700",
};
const STATUS_LABELS = {
  PENDING: "Pendiente", PROCESSING: "Procesando…", READY: "Listo", ERROR: "Error",
};

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.title = "Documentos";
    fetchDocuments();
  }, []);

  const fetchDocuments = () => {
    setLoading(true);
    getDocuments()
      .then((res) => setDocuments(res.data))
      .catch(() => toast.error("Error cargando documentos"))
      .finally(() => setLoading(false));
  };

  const handleUpload = async (file) => {
    if (!file) return;
    const allowed = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];
    if (!allowed.includes(file.type)) {
      toast.error("Solo se admiten PDF, DOCX y TXT");
      return;
    }
    setUploading(true);
    try {
      const res = await uploadDocument(file);
      setDocuments((prev) => [res.data, ...prev]);
      toast.success("Documento subido. Procesando en segundo plano…");
    } catch {
      toast.error("Error subiendo documento");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este documento y sus fragmentos del índice?")) return;
    try {
      await deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      toast.success("Documento eliminado");
    } catch {
      toast.error("Error eliminando documento");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleUpload(file);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 mt-14">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Base de Conocimiento</h1>
      <p className="text-sm text-gray-500 mb-6">
        Sube documentos (PDF, DOCX, TXT) que el agente IA usará como base de conocimiento para responder preguntas.
      </p>

      {/* Zona de upload */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors mb-6 ${
          dragging ? "border-indigo-400 bg-indigo-50" : "border-gray-300 bg-gray-50 hover:border-indigo-300"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files[0])}
        />
        <FaCloudUploadAlt className="mx-auto text-4xl text-indigo-400 mb-3" />
        {uploading ? (
          <p className="text-sm text-indigo-600 font-medium">Subiendo documento…</p>
        ) : (
          <>
            <p className="text-sm text-gray-600 font-medium">Arrastra un archivo aquí o haz clic para seleccionar</p>
            <p className="text-xs text-gray-400 mt-1">PDF, DOCX, TXT — máx. 10 MB</p>
          </>
        )}
      </div>

      {/* Lista de documentos */}
      {loading ? (
        <Loader />
      ) : documents.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <FaFileAlt className="mx-auto text-4xl mb-3 opacity-30" />
          <p className="italic">No hay documentos aún. Sube el primero.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                <FaFileAlt className="text-indigo-400 text-xl shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-800">{doc.originalName}</p>
                  <p className="text-xs text-gray-400">
                    {formatSize(doc.size)} · {new Date(doc.createdAt).toLocaleDateString("es-ES")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-0.5 rounded font-medium ${STATUS_STYLES[doc.status] ?? "bg-gray-100 text-gray-500"}`}>
                  {STATUS_LABELS[doc.status] ?? doc.status}
                </span>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="text-red-400 hover:text-red-600 transition"
                  title="Eliminar"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Documents;
