import {
  Navigate,
  Outlet,
  Route,
  BrowserRouter as Router,
  Routes
} from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./App.css";
import Header from "./components/Header";
import { AuthProvider, useAuthContext } from "./context/AuthContext";
import AgentChat from "./pages/AgentChat";
import ContractTemplates from "./pages/ContractTemplates";
import Contracts from "./pages/Contracts";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import LeadDetail from "./pages/LeadDetail";
import Leads from "./pages/Leads";
import Login from "./pages/Login";
import Pipeline from "./pages/Pipeline";
import Register from "./pages/Register";
import Settings from "./pages/Settings";
import Users from "./pages/Users";

const PrivateRoute = () => {
  const { session } = useAuthContext();
  return session ? <Outlet /> : <Navigate to="/login" replace />;
};

export function App() {
  return (
    <>
      <ToastContainer />
      <Router>
        <AuthProvider>
          <Header />
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/leads/:id" element={<LeadDetail />} />
              <Route path="/pipeline" element={<Pipeline />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/agent" element={<AgentChat />} />
              <Route path="/contracts" element={<Contracts />} />
              <Route path="/contracts/templates" element={<ContractTemplates />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/users" element={<Users />} />
            </Route>
          </Routes>
        </AuthProvider>
      </Router>
    </>
  );
}

export default App;
