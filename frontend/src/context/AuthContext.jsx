import { createContext, useContext } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { login as loginFunction, register as registerFunction } from "../services/authService";

export const AuthContext = createContext();

export const getSession = () => {
  return JSON.parse(localStorage.getItem("session"));
}

export const AuthProvider = ({ children }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const login = async (username, password) => {
    try {
      const { data } = await loginFunction({ username, password });
      setItemsSesion(data);
      toast.success(t("loginSuccess"));
      navigate("/");
    } catch (error) {

      if (error.status === 404) {
        toast.error(t("invalidCredentials"));
        return;
      }

      toast.error(t("loginError"));
    }
  };

  const register = async (username, email, password) => {
    try {
      const { data } = await registerFunction({ username, email, password });
      setItemsSesion(data);
      toast.success(t("registerSuccess"));
      navigate("/");
    } catch (error) {
      toast.error(t("registerError"));
    }
  };

  const logout = () => {
    toast.success(t("logoutSuccess"));
    removeItemsSesion();
    navigate("/");
  };

  const setItemsSesion = (data) => {
    localStorage.setItem("session", JSON.stringify(data));
  }

  const removeItemsSesion = () => {
    localStorage.removeItem("session");
  }

  return (
    <AuthContext.Provider value={{ session: getSession(), register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);

