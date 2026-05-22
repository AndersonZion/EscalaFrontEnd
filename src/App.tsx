import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { LoadingProvider } from "./contexts/LoadingContext"; // ← Primeiro
import { ScheduleProvider } from "./contexts/ScheduleContext"; // ← Depois
import GlobalSpinner from "./components/GlobalSpinner/GlobalSpinner";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Employees from "./pages/Employees/Employees";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute";
import Incompatibilities from "./pages/Incompatibilities/Incompatibilities";
import Preferences from "./pages/Preferences/Preferences";
import FixedGroups from "./pages/FixedGroups/FixedGroups";
import Schedule from "./pages/Schedule/Schedule";
import ReplaceEmployee from "./pages/ReplaceEmployee/ReplaceEmployee";

function App() {
  return (
    <Router>
      <AuthProvider>
        <LoadingProvider>
          {" "}
          {/* ← LoadingProvider deve envolver ScheduleProvider */}
          <ScheduleProvider>
            {" "}
            {/* ← ScheduleProvider dentro do LoadingProvider */}
            <GlobalSpinner />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/employees"
                element={
                  <PrivateRoute>
                    <Employees />
                  </PrivateRoute>
                }
              />
              // Adicione a rota
              <Route
                path="/incompatibilities"
                element={
                  <PrivateRoute>
                    <Incompatibilities />
                  </PrivateRoute>
                }
              />
              <Route
                path="/preferences"
                element={
                  <PrivateRoute>
                    <Preferences />
                  </PrivateRoute>
                }
              />
              <Route
                path="/fixed-groups"
                element={
                  <PrivateRoute>
                    <FixedGroups />
                  </PrivateRoute>
                }
              />
              <Route
                path="/schedule"
                element={
                  <PrivateRoute>
                    <Schedule />
                  </PrivateRoute>
                }
              />
              <Route
                path="/replace-employee"
                element={
                  <PrivateRoute>
                    <ReplaceEmployee />
                  </PrivateRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ScheduleProvider>
        </LoadingProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
