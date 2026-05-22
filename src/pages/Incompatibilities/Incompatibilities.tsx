import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useSchedule } from "../../contexts/ScheduleContext";
import Header from "../../components/Header/Header";
import PageHeader from "../../components/PageHeader/PageHeader";
import styles from "./Incompatibilities.module.css";

const Incompatibilities: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const {
    employees,
    loadEmployees,
    loadIncompatibilities,
    addIncompatibility,
    deleteIncompatibility,
  } = useSchedule();
  const [incompatibilities, setIncompatibilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedIncompatible, setSelectedIncompatible] = useState("");
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await loadEmployees();
      const data = await loadIncompatibilities();
      setIncompatibilities(data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIncompatibility = async () => {
    if (!selectedEmployee || !selectedIncompatible) {
      setMessage({ type: "error", text: "Selecione ambos os funcionários!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    if (selectedEmployee === selectedIncompatible) {
      setMessage({
        type: "error",
        text: "Não é possível adicionar incompatibilidade com o mesmo funcionário!",
      });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    try {
      await addIncompatibility(selectedEmployee, selectedIncompatible);
      await loadData();
      setSelectedEmployee("");
      setSelectedIncompatible("");
      setMessage({
        type: "success",
        text: "Incompatibilidade adicionada com sucesso!",
      });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text: "Erro ao adicionar incompatibilidade",
      });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleRemoveIncompatibility = async (
    emp1Id: string,
    emp2Id: string
  ) => {
    if (window.confirm("Remover esta incompatibilidade?")) {
      try {
        await deleteIncompatibility(emp1Id, emp2Id);
        await loadData();
        setMessage({ type: "success", text: "Incompatibilidade removida!" });
        setTimeout(() => setMessage(null), 3000);
      } catch (error) {
        setMessage({
          type: "error",
          text: "Erro ao remover incompatibilidade",
        });
        setTimeout(() => setMessage(null), 3000);
      }
    }
  };

  const activeEmployees = employees.filter((e) => e.status === "active");
  const employeeMap = new Map(employees.map((e) => [e.id, e]));

  if (loading) {
    return (
      <div>
        <Header />
        <div className={styles.container}>
          <div className={styles.loading}>Carregando...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <PageHeader
          icon="🚫"
          title="Incompatibilidades"
          subtitle="Gerencie quais funcionários não podem trabalhar juntos"
          showBackButton={true}
          backTo="/"
        />

        {message && (
          <div className={`${styles.message} ${styles[message.type]}`}>
            {message.text}
          </div>
        )}

        {isAdmin && (
          <div className={styles.addSection}>
            <h3>➕ Adicionar Incompatibilidade</h3>
            <div className={styles.addForm}>
              <div className={styles.selectGroup}>
                <label>Funcionário</label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className={styles.select}
                >
                  <option value="">Selecione...</option>
                  {activeEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} - {emp.position}
                    </option>
                  ))}
                </select>
              </div>

              <span className={styles.blockIcon}>🚫</span>

              <div className={styles.selectGroup}>
                <label>Não pode trabalhar com</label>
                <select
                  value={selectedIncompatible}
                  onChange={(e) => setSelectedIncompatible(e.target.value)}
                  className={styles.select}
                  disabled={!selectedEmployee}
                >
                  <option value="">Selecione...</option>
                  {activeEmployees
                    .filter((e) => e.id !== selectedEmployee)
                    .map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.position}
                      </option>
                    ))}
                </select>
              </div>

              <button
                onClick={handleAddIncompatibility}
                className={styles.addBtn}
                disabled={!selectedEmployee || !selectedIncompatible}
              >
                Adicionar
              </button>
            </div>
          </div>
        )}

        <div className={styles.listSection}>
          <h3>📋 Lista de Incompatibilidades</h3>

          {incompatibilities.length === 0 ? (
            <div className={styles.emptyState}>
              <p>😕 Nenhuma incompatibilidade cadastrada</p>
              <p>
                Adicione duplas de funcionários que não podem trabalhar juntos
              </p>
            </div>
          ) : (
            <div className={styles.incompatibilitiesGrid}>
              {incompatibilities.map((item) => {
                const emp1 = employeeMap.get(item.employee_id);
                const emp2 = employeeMap.get(item.incompatible_with);

                if (!emp1 || !emp2) return null;

                // Mostrar apenas uma vez (evitar duplicidade)
                if (item.employee_id > item.incompatible_with) return null;

                return (
                  <div key={item.id} className={styles.incompatibilityCard}>
                    <div className={styles.incompatiblePair}>
                      <div className={styles.employeeInfo}>
                        <span className={styles.employeeName}>{emp1.name}</span>
                        <span className={styles.employeePosition}>
                          ({emp1.position})
                        </span>
                      </div>
                      <span className={styles.blockIconSmall}>🚫</span>
                      <div className={styles.employeeInfo}>
                        <span className={styles.employeeName}>{emp2.name}</span>
                        <span className={styles.employeePosition}>
                          ({emp2.position})
                        </span>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() =>
                          handleRemoveIncompatibility(
                            item.employee_id,
                            item.incompatible_with
                          )
                        }
                        className={styles.removeBtn}
                      >
                        ✕ Remover
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={styles.infoBox}>
          💡 <strong>Como funciona:</strong> Funcionários marcados como
          incompatíveis nunca serão colocados na mesma dupla ao gerar a escala
          automaticamente.
        </div>
      </div>
    </div>
  );
};

export default Incompatibilities;
