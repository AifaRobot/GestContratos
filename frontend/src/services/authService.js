import { apiPost } from "../utils/makeResponse";

export const login    = (credentials) => apiPost("/auth/login",    credentials);
export const register = (userData)    => apiPost("/auth/register", userData);
