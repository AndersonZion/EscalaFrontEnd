import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header/Header";
import styles from "./FixedGroups.module.css";

const FixedGroups: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { employees, getFixedGroups, updateFixedGroups, clearFixedGroups } =
    useSchedule();
  const [groups, setGroups] = useState<any[][]>([]);
  const [availableEmployees, setAvailableEmployees] = useState<any[]>([]);
  const [editingGroup, setEditingGroup] = useState<number | null>(null);
  const [tempEmployee1, setTempEmployee1] = useState<string>("");
  const [tempEmployee2, setTempEmployee2] = useState<string>("");
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = () => {
    const fixedGroups = getFixedGroups();
    setGroups(fixedGroups);

    // Lista de funcionários ativos
    const activeEmps = employees.filter((e) => e.status === "active");
    setAvailableEmployees(activeEmps);
  };

  const handleEditGroup = (index: number) => {
    setEditingGroup(index);
    setTempEmployee1(groups[index][0]?.id || "");
    setTempEmployee2(groups[index][1]?.id || "");
  };

  const handleSaveGroup = (index: number) => {
    if (!tempEmployee1 || !tempEmployee2) {
      setMessage({ type: "error", text: "Selecione ambos os funcionários!" });
      return;
    }

    if (tempEmployee1 === tempEmployee2) {
      setMessage({
        type: "error",
        text: "Os funcionários devem ser diferentes!",
      });
      return;
    }

    // Verificar se os funcionários são compatíveis
    const emp1 = employees.find((e) => e.id === tempEmployee1);
    const emp2 = employees.find((e) => e.id === tempEmployee2);

    if (
      emp1?.incompatibleWith?.includes(tempEmployee2) ||
      emp2?.incompatibleWith?.includes(tempEmployee1)
    ) {
      setMessage({
        type: "error",
        text: `${emp1?.name} e ${emp2?.name} são INCOMPATÍVEIS!`,
      });
      return;
    }

    // Criar novos grupos
    const newGroups = [...groups];
    newGroups[index] = [emp1, emp2];

    setGroups(newGroups);
    updateFixedGroups(newGroups);
    setEditingGroup(null);
    setMessage({ type: "success", text: "Grupos atualizados com sucesso!" });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleResetGroups = () => {
    if (
      window.confirm(
        "Isso irá recriar todos os grupos aleatoriamente. Continuar?"
      )
    ) {
      clearFixedGroups();
      loadGroups();
      setMessage({ type: "success", text: "Grupos recriados aleatoriamente!" });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const getEmployeeName = (emp: any) => {
    if (!emp) return "Selecionar";
    return `${emp.name} (${emp.position})`;
  };

  const getEmployeePreference = (emp: any) => {
    if (!emp) return "";
    switch (emp.preference) {
      case "friday":
        return "🌙 Sexta";
      case "saturday":
        return "⭐ Sábado";
      default:
        return "📅 Ambos";
    }
  };

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>

        <div className={styles.header}>
          <h1>🔧 Gerenciar Grupos Fixos</h1>
          <p>Edite permanentemente a composição das duplas</p>
        </div>

        {message && (
          <div className={`${styles.message} ${styles[message.type]}`}>
            {message.text}
          </div>
        )}

        <div className={styles.infoBox}>
          💡 <strong>Como funciona:</strong> Altere os grupos fixos
          permanentemente. A sequência futura usará os novos grupos. A troca
          diária não é afetada.
        </div>

        <div className={styles.groupsContainer}>
          {groups.map((group, idx) => (
            <div key={idx} className={styles.groupCard}>
              <div className={styles.groupHeader}>
                <span className={styles.groupBadge}>Grupo {idx + 1}</span>
                {editingGroup !== idx && (
                  <button
                    className={styles.editBtn}
                    onClick={() => handleEditGroup(idx)}
                    disabled={!isAdmin}
                  >
                    ✏️ Editar
                  </button>
                )}
              </div>

              {editingGroup === idx ? (
                <div className={styles.editForm}>
                  <div className={styles.selectGroup}>
                    <label>Funcionário 1 (Diurno) 🌞</label>
                    <select
                      value={tempEmployee1}
                      onChange={(e) => setTempEmployee1(e.target.value)}
                      className={styles.select}
                    >
                      <option value="">Selecione...</option>
                      {availableEmployees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} - {emp.position}{" "}
                          {getEmployeePreference(emp)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.selectGroup}>
                    <label>Funcionário 2 (Noturno) 🌙</label>
                    <select
                      value={tempEmployee2}
                      onChange={(e) => setTempEmployee2(e.target.value)}
                      className={styles.select}
                    >
                      <option value="">Selecione...</option>
                      {availableEmployees
                        .filter((e) => e.id !== tempEmployee1)
                        .map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name} - {emp.position}{" "}
                            {getEmployeePreference(emp)}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className={styles.editActions}>
                    <button
                      className={styles.saveBtn}
                      onClick={() => handleSaveGroup(idx)}
                    >
                      💾 Salvar
                    </button>
                    <button
                      className={styles.cancelBtn}
                      onClick={() => setEditingGroup(null)}
                    >
                      ❌ Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className={styles.groupBody}>
                  <div className={styles.member}>
                    <span className={styles.memberIcon}>🌞</span>
                    <div className={styles.memberInfo}>
                      <span className={styles.memberName}>
                        {getEmployeeName(group[0])}
                      </span>
                      <span className={styles.memberPref}>
                        {getEmployeePreference(group[0])}
                      </span>
                    </div>
                  </div>
                  <div className={styles.vs}>VS</div>
                  <div className={styles.member}>
                    <span className={styles.memberIcon}>🌙</span>
                    <div className={styles.memberInfo}>
                      <span className={styles.memberName}>
                        {getEmployeeName(group[1])}
                      </span>
                      <span className={styles.memberPref}>
                        {getEmployeePreference(group[1])}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {isAdmin && (
          <div className={styles.actionBox}>
            <button onClick={handleResetGroups} className={styles.resetBtn}>
              🔄 Recriar Grupos Aleatoriamente
            </button>
            <p className={styles.actionNote}>
              ⚠️ Isso irá recriar todos os grupos do zero, mantendo as regras de
              incompatibilidade e preferências.
            </p>
          </div>
        )}

        <div className={styles.infoBox}>
          <strong>📌 Importante:</strong>
          <ul>
            <li>✅ A edição altera os grupos permanentemente</li>
            <li>✅ A sequência futura usa os novos grupos</li>
            <li>✅ A continuidade entre meses é mantida</li>
            <li>✅ A troca diária (Drag & Drop) continua separada</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FixedGroups;
