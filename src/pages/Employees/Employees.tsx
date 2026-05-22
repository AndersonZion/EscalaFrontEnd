import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useSchedule } from "../../contexts/ScheduleContext";
import Header from "../../components/Header/Header";
import PageHeader from "../../components/PageHeader/PageHeader";
import EmployeeModal from "../../components/EmployeeModal/EmployeeModal";
import styles from "./Employees.module.css";

const Employees: React.FC = () => {
  const { isAdmin } = useAuth();
  const { employees, loadEmployees, deleteEmployee, loading } = useSchedule();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);

  useEffect(() => {
    loadEmployees(statusFilter);
  }, [statusFilter]);

  const handleRefresh = () => {
    loadEmployees(statusFilter);
  };

  const handleStatusChange = (newStatus: string) => {
    setStatusFilter(newStatus);
    loadEmployees(newStatus);
  };

  const searchFiltered = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "✅ Ativo";
      case "inactive":
        return "❌ Inativo";
      case "vacation":
        return "🏖️ Férias";
      default:
        return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "active":
        return styles.statusActive;
      case "inactive":
        return styles.statusInactive;
      case "vacation":
        return styles.statusVacation;
      default:
        return "";
    }
  };

  const handleDelete = (id: string | undefined) => {
    if (!id) return;
    if (window.confirm("Tem certeza que deseja remover este funcionário?")) {
      deleteEmployee(id);
    }
  };

  const handleEdit = (employee: any) => {
    setEditingEmployee(employee);
    setModalOpen(true);
  };

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <PageHeader
          icon="👥"
          title="Funcionários"
          subtitle="Gerencie todos os colaboradores da sua equipe"
          showBackButton={true}
          backTo="/"
        />

        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="🔍 Buscar por nome ou cargo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />

          <div className={styles.filterWrapper}>
            <select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">📋 Todos</option>
              <option value="active">✅ Ativos</option>
              <option value="inactive">❌ Inativos</option>
              <option value="vacation">🏖️ Férias</option>
            </select>
          </div>

          <div className={styles.stats}>
            Mostrando {searchFiltered.length} de {employees.length}
          </div>

          <button
            onClick={handleRefresh}
            className={styles.refreshBtn}
            title="Recarregar"
          >
            🔄
          </button>

          {isAdmin && (
            <button
              onClick={() => setModalOpen(true)}
              className={styles.addBtn}
            >
              + Novo Funcionário
            </button>
          )}
        </div>

        {loading ? (
          <div className={styles.loading}>Carregando funcionários...</div>
        ) : (
          <div className={styles.employeesGrid}>
            {searchFiltered.map((employee) => (
              <div
                key={employee.id}
                className={`${styles.employeeCard} ${getStatusClass(
                  employee.status || "active"
                )}`}
              >
                <div className={styles.avatar}>{employee.name.charAt(0)}</div>
                <div className={styles.employeeInfo}>
                  <h3 className={styles.employeeName}>{employee.name}</h3>
                  <p className={styles.employeePosition}>{employee.position}</p>
                  <div className={styles.badges}>
                    <span
                      className={`${styles.statusBadge} ${getStatusClass(
                        employee.status || "active"
                      )}`}
                    >
                      {getStatusLabel(employee.status || "active")}
                    </span>
                    {employee.preference && (
                      <span className={styles.preferenceBadge}>
                        {employee.preference === "friday" && "🌙 Prefere Sexta"}
                        {employee.preference === "saturday" &&
                          "⭐ Prefere Sábado"}
                        {employee.preference === "both" &&
                          "📅 Disponível ambos"}
                      </span>
                    )}
                  </div>
                  <div className={styles.employeeId}>ID: {employee.id}</div>
                </div>
                {isAdmin && (
                  <div className={styles.actions}>
                    <button
                      onClick={() => handleEdit(employee)}
                      className={styles.editBtn}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(employee.id)}
                      className={styles.deleteBtn}
                      title="Remover"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && searchFiltered.length === 0 && (
          <div className={styles.emptyState}>
            <p>😕 Nenhum funcionário encontrado</p>
            <p>Tente buscar por outro nome ou cargo</p>
          </div>
        )}
      </div>

      <EmployeeModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEmployee(null);
          loadEmployees(statusFilter);
        }}
        employee={editingEmployee}
      />
    </div>
  );
};

export default Employees;
