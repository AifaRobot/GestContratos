import { apiPost } from "../utils/makeResponse";

export const sendRagMessage = (question, history = []) =>
  apiPost("/rag/chat", { question, history });
