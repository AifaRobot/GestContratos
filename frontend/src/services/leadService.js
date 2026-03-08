import { apiDelete, apiGet, apiPatch, apiPost } from "../utils/makeResponse";

export const getLeads        = (params)        => apiGet("/leads", params);
export const getLead         = (id)            => apiGet(`/leads/${id}`);
export const createLead      = (body)          => apiPost("/leads", body);
export const updateLead      = (id, body)      => apiPatch(`/leads/${id}`, body);
export const updateLeadStage = (id, stage)     => apiPatch(`/leads/${id}/stage`, { stage });
export const deleteLead      = (id)            => apiDelete(`/leads/${id}`);
export const getActivities   = (leadId)        => apiGet(`/leads/${leadId}/activities`);
export const addActivity     = (leadId, body)  => apiPost(`/leads/${leadId}/activities`, body);
