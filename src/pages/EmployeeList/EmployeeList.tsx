import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header/Header";
import styles from "./EmployeeList.module.css";

const EmployeeList: React.FC = () => {
  const { employees } = useSchedule();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>
        <div className={styles.header}>
          <h1>👥 Lista de Funcionários</h1>
          <p>Visualize todos os colaboradores da sua equipe</p>
        </div>
        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="🔍 Buscar por nome ou cargo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <div className={styles.stats}>
            Total: {employees.length} funcionários
          </div>
        </div>
        <div className={styles.employeesGrid}>
          {filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              className={styles.employeeCard}
              onClick={() => navigate(`/EmployeeDetails/${employee.id}`)}
            >
              <div className={styles.avatar}>{employee.name.charAt(0)}</div>
              <div className={styles.employeeInfo}>
                <h3 className={styles.employeeName}>{employee.name}</h3>
                <p className={styles.employeePosition}>{employee.position}</p>
                {employee.preference && (
                  <span className={styles.preferenceBadge}>
                    {employee.preference === "friday" && "🌙 Prefere Sexta"}
                    {employee.preference === "saturday" && "⭐ Prefere Sábado"}
                    {employee.preference === "both" && "📅 Disponível ambos"}
                  </span>
                )}
                <div className={styles.employeeId}>ID: {employee.id}</div>
              </div>
            </div>
          ))}
        </div>
        {filteredEmployees.length === 0 && (
          <div className={styles.emptyState}>
            <p>😕 Nenhum funcionário encontrado</p>
            <p>Tente buscar por outro nome ou cargo</p>
          </div>
        )}
        {!isAdmin && (
          <div className={styles.infoBox}>
            💡 Apenas administradores podem editar informações dos funcionários.
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeList;
