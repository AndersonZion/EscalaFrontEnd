import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ScheduleProvider } from "./contexts/ScheduleContext";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Schedule from "./pages/Schedule/Schedule";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute";
import styles from "./App.module.css";
import EmployeeList from "./pages/EmployeeList/EmployeeList";
import EmployeeDetails from "./pages/EmployeeDetails/EmployeeDetails";
import Incompatibilities from "./pages/Incompatibilities/Incompatibilities";
import Preferences from "./pages/Preferences/Preferences";

function App() {
  return (
    <Router>
      <AuthProvider>
        <ScheduleProvider>
          <div className={styles.app}>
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
                path="/schedule"
                element={
                  <PrivateRoute>
                    <Schedule />
                  </PrivateRoute>
                }
              />
              <Route
                path="/EmployeeList"
                element={
                  // ← Rota conforme seu padrão
                  <PrivateRoute>
                    <EmployeeList />
                  </PrivateRoute>
                }
              />
              <Route
                path="/EmployeeDetails/:id"
                element={
                  <PrivateRoute>
                    <EmployeeDetails />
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
                path="/preferences"
                element={
                  <PrivateRoute>
                    <Preferences />
                  </PrivateRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </ScheduleProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
