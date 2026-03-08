import { apiDelete, apiGet, makeResponse } from "../utils/makeResponse";

export const getDocuments    = ()      => apiGet("/documents");
export const getDocument     = (id)    => apiGet(`/documents/${id}`);
export const deleteDocument  = (id)    => apiDelete(`/documents/${id}`);

export const uploadDocument = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return makeResponse("/documents", { method: "POST", body: formData });
};
