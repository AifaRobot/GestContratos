import { apiGet, apiPatch, apiPost } from "../utils/makeResponse";

export const getContracts       = (params)            => apiGet("/contracts", params);
export const getContract        = (id)                => apiGet(`/contracts/${id}`);
export const createContract     = (body)              => apiPost("/contracts", body);
export const generateContract   = (leadId, templateId) =>
  apiPost(`/contracts/generate/${leadId}${templateId ? `?templateId=${templateId}` : ""}`, {});

export const getTemplates       = ()                  => apiGet("/contracts/templates");
export const createTemplate     = (body)              => apiPost("/contracts/templates", body);
export const updateTemplate     = (id, body)          => apiPatch(`/contracts/templates/${id}`, body);

// PDF download — returns a blob
export const downloadContractPdf = async (id) => {
  const { getSession } = await import("../context/AuthContext");
  const session = getSession();
  const apiUrl = import.meta.env.VITE_API_URL;
  const res = await fetch(`${apiUrl}/contracts/${id}/pdf`, {
    headers: { Authorization: `Bearer ${session?.access_token}` },
  });
  if (!res.ok) throw new Error("Failed to download PDF");
  return res.blob();
};
