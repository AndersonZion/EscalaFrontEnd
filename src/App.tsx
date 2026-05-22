import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ScheduleProvider } from "./contexts/ScheduleContext";
import { LoadingProvider } from "./contexts/LoadingContext";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Employees from "./pages/Employees/Employees";
import Preferences from "./pages/Preferences/Preferences";
import Incompatibilities from "./pages/Incompatibilities/Incompatibilities";
import FixedGroups from "./pages/FixedGroups/FixedGroups";
import Schedule from "./pages/Schedule/Schedule";
import ReplaceEmployee from "./pages/ReplaceEmployee/ReplaceEmployee";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute";

function App() {
  return (
    <Router>
      <AuthProvider>
        <LoadingProvider>
          <ScheduleProvider>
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
              <Route
                path="/preferences"
                element={
                  <PrivateRoute>
                    <Preferences />
                  </PrivateRoute>
                }
              />
              <Route
                path="/incompatibilities"
                element={
                  <PrivateRoute>
                    <Incompatibilities />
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
