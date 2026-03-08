import { apiPost } from "../utils/makeResponse";

export const scoreLead = (leadId) => apiPost(`/scoring/${leadId}`, {});
