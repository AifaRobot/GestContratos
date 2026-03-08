import { apiGet, apiPatch } from "../utils/makeResponse";

export const getUsers  = (params)    => apiGet("/users", params);
export const updateUser = (id, body) => apiPatch(`/users/${id}`, body);
