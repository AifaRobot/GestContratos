import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaFileContract, FaFunnelDollar, FaRobot, FaUserShield } from "react-icons/fa";
import { FaGear } from "react-icons/fa6";
import { IoLogOutSharp } from "react-icons/io5";
import { MdDashboard, MdFolderOpen } from "react-icons/md";
import { RiLoginBoxFill } from "react-icons/ri";
import { TbLayoutKanban } from "react-icons/tb";
import { Link } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext";
import "./index.css";

function Header() {
  const { t } = useTranslation();
  const { session, logout } = useAuthContext();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const close = () => setOpen(false);

  return (
    <div className="header">
      {/* Logo */}
      <Link to="/dashboard">
        <div className="logo-button">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
          <span className="logo-text">GestContratos</span>
        </div>
      </Link>

      <div className="options-buttons">
        {session === null ? (
          <Link to="/login">
            <div className="button option-button option-svg" title="Iniciar sesión">
              <RiLoginBoxFill />
            </div>
          </Link>
        ) : (
          <>
            <Link to="/leads" title="Leads">
              <div className="button option-button option-svg"><FaFunnelDollar /></div>
            </Link>
            <Link to="/pipeline" title="Pipeline">
              <div className="button option-button option-svg"><TbLayoutKanban /></div>
            </Link>
            <Link to="/agent" title="Agente IA">
              <div className="button option-button option-svg"><FaRobot /></div>
            </Link>

            <div className="relative" ref={dropdownRef}>
              <div
                className="button option-button option-svg"
                onClick={() => setOpen(!open)}
                title="Menú"
              >
                <BsThreeDotsVertical />
              </div>

              {open && (
                <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50">
                  <Link to="/dashboard" onClick={close}><div className="dropdown-item"><MdDashboard className="mr-3 opacity-60" />Dashboard</div></Link>
                  <Link to="/leads" onClick={close}><div className="dropdown-item"><FaFunnelDollar className="mr-3 opacity-60" />Leads</div></Link>
                  <Link to="/pipeline" onClick={close}><div className="dropdown-item"><TbLayoutKanban className="mr-3 opacity-60" />Pipeline</div></Link>
                  <Link to="/agent" onClick={close}><div className="dropdown-item"><FaRobot className="mr-3 opacity-60" />Agente IA</div></Link>
                  <Link to="/documents" onClick={close}><div className="dropdown-item"><MdFolderOpen className="mr-3 opacity-60" />Documentos</div></Link>
                  <Link to="/contracts" onClick={close}><div className="dropdown-item"><FaFileContract className="mr-3 opacity-60" />Contratos</div></Link>

                  <div className="border-t border-slate-100 my-1" />

                  {session?.user?.isAdmin && (
                    <Link to="/users" onClick={close}>
                      <div className="dropdown-item option-admin-button"><FaUserShield className="mr-3 opacity-70" />Usuarios</div>
                    </Link>
                  )}
                  <Link to="/settings" onClick={close}><div className="dropdown-item"><FaGear className="mr-3 opacity-60" />{t("settings")}</div></Link>
                  <div
                    className="dropdown-item option-button-logout"
                    onClick={() => { close(); logout(); }}
                  >
                    <IoLogOutSharp className="mr-3 opacity-70" />{t("logout")}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Header;
