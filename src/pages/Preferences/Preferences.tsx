import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useSchedule } from "../../contexts/ScheduleContext";
import Header from "../../components/Header/Header";
import styles from "./Preferences.module.css";

const Preferences: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { employees, updateEmployee } = useSchedule();
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | "friday" | "saturday" | "both">(
    "all"
  );

  const updatePreference = async (
    employeeId: string,
    preference: "friday" | "saturday" | "both"
  ) => {
    if (!isAdmin) return;

    setSaving(true);
    try {
      updateEmployee(employeeId, { preference });
    } catch (error) {
      console.error("Erro ao atualizar preferência:", error);
      alert("Erro ao salvar preferência. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const getPreferenceLabel = (preference: string) => {
    switch (preference) {
      case "friday":
        return "🌙 Sexta-feira";
      case "saturday":
        return "⭐ Sábado";
      case "both":
        return "📅 Ambos os dias";
      default:
        return "📅 Ambos os dias";
    }
  };

  const getPreferenceClass = (preference: string) => {
    switch (preference) {
      case "friday":
        return styles.preferenceFriday;
      case "saturday":
        return styles.preferenceSaturday;
      case "both":
        return styles.preferenceBoth;
      default:
        return styles.preferenceBoth;
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    if (filter === "all") return true;
    return emp.preference === filter;
  });

  const stats = {
    total: employees.length,
    friday: employees.filter((e) => e.preference === "friday").length,
    saturday: employees.filter((e) => e.preference === "saturday").length,
    both: employees.filter((e) => e.preference === "both" || !e.preference)
      .length,
  };

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>

        <div className={styles.header}>
          <h1>📅 Preferências de Disponibilidade</h1>
          <p>Defina quais dias cada funcionário prefere trabalhar</p>
        </div>

        {/* Stats Cards */}
        <div className={styles.statsContainer}>
          <div className={`${styles.statCard} ${styles.statTotal}`}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total</div>
          </div>
          <div className={`${styles.statCard} ${styles.statFriday}`}>
            <div className={styles.statValue}>{stats.friday}</div>
            <div className={styles.statLabel}>🌙 Sexta</div>
          </div>
          <div className={`${styles.statCard} ${styles.statSaturday}`}>
            <div className={styles.statValue}>{stats.saturday}</div>
            <div className={styles.statLabel}>⭐ Sábado</div>
          </div>
          <div className={`${styles.statCard} ${styles.statBoth}`}>
            <div className={styles.statValue}>{stats.both}</div>
            <div className={styles.statLabel}>📅 Ambos</div>
          </div>
        </div>

        {/* Filtros */}
        <div className={styles.filterContainer}>
          <button
            className={`${styles.filterBtn} ${
              filter === "all" ? styles.active : ""
            }`}
            onClick={() => setFilter("all")}
          >
            Todos ({stats.total})
          </button>
          <button
            className={`${styles.filterBtn} ${
              filter === "friday" ? styles.active : ""
            }`}
            onClick={() => setFilter("friday")}
          >
            🌙 Sexta ({stats.friday})
          </button>
          <button
            className={`${styles.filterBtn} ${
              filter === "saturday" ? styles.active : ""
            }`}
            onClick={() => setFilter("saturday")}
          >
            ⭐ Sábado ({stats.saturday})
          </button>
          <button
            className={`${styles.filterBtn} ${
              filter === "both" ? styles.active : ""
            }`}
            onClick={() => setFilter("both")}
          >
            📅 Ambos ({stats.both})
          </button>
        </div>

        {/* Info Box */}
        <div className={styles.infoBox}>
          💡 <strong>Como funciona:</strong> A escala automática respeitará
          estas preferências. Funcionários que preferem <strong>Sexta</strong>{" "}
          só serão alocados nesse dia, os que preferem <strong>Sábado</strong>{" "}
          apenas no sábado, e os que escolhem <strong>Ambos</strong> podem
          trabalhar em qualquer dia.
        </div>

        {/* Lista de Funcionários */}
        <div className={styles.employeesList}>
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className={styles.preferenceCard}>
              <div className={styles.employeeInfo}>
                <div className={styles.avatar}>{employee.name.charAt(0)}</div>
                <div className={styles.details}>
                  <div className={styles.name}>{employee.name}</div>
                  <div className={styles.position}>{employee.position}</div>
                </div>
              </div>

              {isAdmin ? (
                <div className={styles.preferenceSelector}>
                  <button
                    className={`${styles.preferenceOption} ${
                      employee.preference === "friday" ? styles.active : ""
                    }`}
                    onClick={() => updatePreference(employee.id, "friday")}
                    disabled={saving}
                    title="Prefere trabalhar apenas na Sexta-feira"
                  >
                    🌙 Sexta
                  </button>
                  <button
                    className={`${styles.preferenceOption} ${
                      employee.preference === "saturday" ? styles.active : ""
                    }`}
                    onClick={() => updatePreference(employee.id, "saturday")}
                    disabled={saving}
                    title="Prefere trabalhar apenas no Sábado"
                  >
                    ⭐ Sábado
                  </button>
                  <button
                    className={`${styles.preferenceOption} ${
                      employee.preference === "both" || !employee.preference
                        ? styles.active
                        : ""
                    }`}
                    onClick={() => updatePreference(employee.id, "both")}
                    disabled={saving}
                    title="Pode trabalhar em ambos os dias"
                  >
                    📅 Ambos
                  </button>
                </div>
              ) : (
                <div
                  className={`${styles.preferenceBadge} ${getPreferenceClass(
                    employee.preference || "both"
                  )}`}
                >
                  {getPreferenceLabel(employee.preference || "both")}
                </div>
              )}
            </div>
          ))}
        </div>

        {!isAdmin && (
          <div className={styles.infoBox}>
            👤 Apenas administradores podem alterar as preferências de
            disponibilidade.
          </div>
        )}

        {isAdmin && (
          <div className={styles.actionBox}>
            <h3>⚙️ Como funciona na geração da escala</h3>
            <ul>
              <li>
                ✅ A escala automática respeita a preferência de cada
                funcionário
              </li>
              <li>✅ Funcionários que preferem SEXTA só trabalham às sextas</li>
              <li>
                ✅ Funcionários que preferem SÁBADO só trabalham aos sábados
              </li>
              <li>✅ Funcionários com AMBOS podem trabalhar em qualquer dia</li>
              <li>
                🔄 O sistema tenta balancear a escala conforme as preferências
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Preferences;
