import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header/Header";
import styles from "./Incompatibilities.module.css";

const Incompatibilities: React.FC = () => {
  const navigate = useNavigate();
  const { employees, updateEmployee } = useSchedule();
  const { isAdmin } = useAuth();
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [selectedIncompatible, setSelectedIncompatible] = useState<string>("");

  const getEmployeeById = (id: string) =>
    employees.find((emp) => emp.id === id);
  const activeEmployees = employees.filter((emp) => emp.status === "active");

  const handleAddIncompatibility = () => {
    if (
      !selectedEmployee ||
      !selectedIncompatible ||
      selectedEmployee === selectedIncompatible
    )
      return;

    const employee = getEmployeeById(selectedEmployee);
    const incompatible = getEmployeeById(selectedIncompatible);

    if (employee && incompatible) {
      const currentIncompatibles = employee.incompatibleWith || [];
      const currentIncompatiblesOfOther = incompatible.incompatibleWith || [];

      if (!currentIncompatibles.includes(selectedIncompatible)) {
        updateEmployee(selectedEmployee, {
          incompatibleWith: [...currentIncompatibles, selectedIncompatible],
        });
      }

      if (!currentIncompatiblesOfOther.includes(selectedEmployee)) {
        updateEmployee(selectedIncompatible, {
          incompatibleWith: [...currentIncompatiblesOfOther, selectedEmployee],
        });
      }
    }
    setSelectedEmployee("");
    setSelectedIncompatible("");
  };

  const handleRemoveIncompatibility = (
    empId: string,
    incompatibleId: string
  ) => {
    const employee = getEmployeeById(empId);
    const incompatible = getEmployeeById(incompatibleId);

    if (employee) {
      const newIncompatibles = (employee.incompatibleWith || []).filter(
        (id) => id !== incompatibleId
      );
      updateEmployee(empId, { incompatibleWith: newIncompatibles });
    }

    if (incompatible) {
      const newIncompatiblesOfOther = (
        incompatible.incompatibleWith || []
      ).filter((id) => id !== empId);
      updateEmployee(incompatibleId, {
        incompatibleWith: newIncompatiblesOfOther,
      });
    }
  };

  // Filtrar apenas incompatibilidades existentes (sem duplicatas)
  const getUniqueIncompatibilities = () => {
    const pairs = new Set<string>();
    const result: Array<{ emp1: any; emp2: any }> = [];

    activeEmployees.forEach((emp) => {
      (emp.incompatibleWith || []).forEach((incId) => {
        const pairKey = `${emp.id}-${incId}`;
        const reverseKey = `${incId}-${emp.id}`;
        if (!pairs.has(reverseKey) && emp.id < incId) {
          pairs.add(pairKey);
          const emp2 = getEmployeeById(incId);
          if (emp2) {
            result.push({ emp1: emp, emp2 });
          }
        }
      });
    });

    return result;
  };

  const uniqueIncompatibilities = getUniqueIncompatibilities();

  return (
    <div>
      <Header />
      <div className={styles.container}>
        {/* Botão Voltar para Dashboard */}
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>

        <div className={styles.header}>
          <h1>🚫 Gerenciar Incompatibilidades</h1>
          <p>Defina quais funcionários não podem trabalhar juntos</p>
        </div>

        {!isAdmin ? (
          <div className={styles.infoBox}>
            💡 Apenas administradores podem gerenciar incompatibilidades.
          </div>
        ) : (
          <>
            <div className={styles.addSection}>
              <h3>➕ Adicionar Incompatibilidade</h3>
              <div className={styles.addForm}>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className={styles.select}
                >
                  <option value="">Selecione um funcionário</option>
                  {activeEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} - {emp.position}
                    </option>
                  ))}
                </select>
                <span className={styles.arrow}>🚫 não pode trabalhar com</span>
                <select
                  value={selectedIncompatible}
                  onChange={(e) => setSelectedIncompatible(e.target.value)}
                  className={styles.select}
                  disabled={!selectedEmployee}
                >
                  <option value="">Selecione um funcionário</option>
                  {activeEmployees
                    .filter((emp) => emp.id !== selectedEmployee)
                    .map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.position}
                      </option>
                    ))}
                </select>
                <button
                  onClick={handleAddIncompatibility}
                  className={styles.addBtn}
                  disabled={!selectedEmployee || !selectedIncompatible}
                >
                  Adicionar
                </button>
              </div>
            </div>

            <div className={styles.listSection}>
              <h3>📋 Lista de Incompatibilidades</h3>
              <div className={styles.incompatibilitiesList}>
                {uniqueIncompatibilities.length > 0 ? (
                  uniqueIncompatibilities.map((item, idx) => (
                    <div key={idx} className={styles.incompatibilityCard}>
                      <div className={styles.incompatiblePair}>
                        <div className={styles.employeeInfo}>
                          <span className={styles.employeeName}>
                            {item.emp1.name}
                          </span>
                          <span className={styles.employeePosition}>
                            ({item.emp1.position})
                          </span>
                        </div>
                        <span className={styles.blockIcon}>🚫</span>
                        <div className={styles.employeeInfo}>
                          <span className={styles.employeeName}>
                            {item.emp2.name}
                          </span>
                          <span className={styles.employeePosition}>
                            ({item.emp2.position})
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            handleRemoveIncompatibility(
                              item.emp1.id,
                              item.emp2.id
                            )
                          }
                          className={styles.removeBtn}
                        >
                          ✕ Remover
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyState}>
                    <p>Nenhuma incompatibilidade cadastrada.</p>
                    <p>
                      Adicione acima as duplas que não podem trabalhar juntas.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.infoBox}>
              💡 As incompatibilidades são aplicadas automaticamente ao
              regenerar a escala.
              <br />O sistema evita criar grupos com duplas bloqueadas.
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Incompatibilities;
