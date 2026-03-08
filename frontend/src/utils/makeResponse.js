// utils/makeResponse.js
const apiUrl = import.meta.env.VITE_API_URL;
import { toast } from "react-toastify";
import { getSession } from "../context/AuthContext";
import i18n from "../i18n";
import { buildQuery } from "./queryBuilder";

export const makeResponse = async (url, config) => {
  try {
    if (!config.headers) {
      if (!(config.body instanceof FormData)) {
        config.headers = {
          "Content-Type": "application/json",
        };
      } else {
        config.headers = {};
      }

      const session = getSession();
      if (session !== null) {
        const { access_token } = session;
        config.headers.Authorization = `Bearer ${access_token}`;
      }
    }

    if (
      config.body &&
      config.method !== "GET" &&
      config.method !== "DELETE" &&
      !(config.body instanceof FormData)
    ) {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(`${apiUrl}${url}`, config);

    if (!response.ok) {
      const errorData = await response.json();

      if (errorData.error.status === 401) {
        localStorage.removeItem("session");

        toast.error(i18n.t("sessionExpired"), {
          autoClose: 1500,
          pauseOnHover: false,
        });
        setTimeout(() => {
          location.reload();
        }, 2000);

        return;
      }

      throw { status: response.status, ...errorData };
    }

    return response.json();
  } catch (error) {
    if (error.name === "TypeError") {
      throw { status: 0, message: "Network error or invalid request" };
    }

    toast.error(i18n.t(error.error.message));

    throw error;
  }
};

export const apiGet    = (url, params = {}) => makeResponse(`${url}${buildQuery(params)}`, { method: "GET" });
export const apiPost   = (url, body)        => makeResponse(url, { method: "POST",  body });
export const apiPatch  = (url, body)        => makeResponse(url, { method: "PATCH", body });
export const apiDelete = (url)              => makeResponse(url, { method: "DELETE" });
