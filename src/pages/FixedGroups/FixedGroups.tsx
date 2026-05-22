import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useSchedule } from "../../contexts/ScheduleContext";
import Header from "../../components/Header/Header";
import PageHeader from "../../components/PageHeader/PageHeader";
import styles from "./FixedGroups.module.css";

const FixedGroups: React.FC = () => {
  const { isAdmin } = useAuth();
  const {
    employees,
    loadEmployees,
    loadFixedGroups,
    saveFixedGroups,
    getAvailableEmployeesForSwap,
    loading,
  } = useSchedule();

  const [groups, setGroups] = useState<any[]>([]);
  const [leftoverEmployees, setLeftoverEmployees] = useState<any[]>([]);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );
  const [editingGroup, setEditingGroup] = useState<number | null>(null);
  const [editingPosition, setEditingPosition] = useState<
    "first" | "second" | null
  >(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [dataLoaded, setDataLoaded] = useState<boolean>(false);

  useEffect(() => {
    const loadData = async () => {
      console.log("🔃 Iniciando carregamento de dados...");
      await loadEmployees();
      await loadGroups();
      setDataLoaded(true);
    };

    loadData();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && groups.length > 0) {
      calculateLeftover(groups);
    }
  }, [employees, groups]);

  const loadGroups = async () => {
    try {
      const data = await loadFixedGroups();
      console.log("✅ Grupos carregados:", data);
      setGroups(data);
      calculateLeftover(data);
    } catch (error) {
      console.error("❌ Erro ao carregar grupos:", error);
      const emptyGroups = [
        [
          { id: "", name: "", position: "" },
          { id: "", name: "", position: "" },
        ],
      ];
      setGroups(emptyGroups);
      calculateLeftover(emptyGroups);
    }
  };

  const calculateLeftover = (currentGroups: any[]) => {
    const usedIds = new Set<string>();
    currentGroups.forEach((group) => {
      if (group[0]?.id && group[0].id !== "") usedIds.add(String(group[0].id));
      if (group[1]?.id && group[1].id !== "") usedIds.add(String(group[1].id));
    });

    const leftover = employees.filter(
      (emp) => emp.status === "active" && !usedIds.has(String(emp.id))
    );
    setLeftoverEmployees(leftover);
  };

  const handleSaveGroups = async (newGroups: any[]) => {
    setSaving(true);
    try {
      console.log("💾 Salvando grupos...", JSON.stringify(newGroups, null, 2));

      setGroups(newGroups);
      await saveFixedGroups(newGroups);
      calculateLeftover(newGroups);

      setMessage({ type: "success", text: "✅ Grupos salvos com sucesso!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("❌ Erro ao salvar grupos:", error);
      setMessage({ type: "error", text: "❌ Erro ao salvar grupos!" });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleAddGroup = () => {
    const newGroups = [
      ...groups,
      [
        { id: "", name: "", position: "" },
        { id: "", name: "", position: "" },
      ],
    ];
    handleSaveGroups(newGroups);
    setMessage({ type: "success", text: "Novo grupo adicionado!" });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleRemoveGroup = (index: number) => {
    if (groups.length <= 1) {
      setMessage({ type: "error", text: "Deve haver pelo menos um grupo!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    const newGroups = groups.filter((_, i) => i !== index);
    handleSaveGroups(newGroups);
    setMessage({ type: "success", text: "Grupo removido!" });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleClearAllGroups = () => {
    if (window.confirm("Tem certeza que deseja limpar todos os grupos?")) {
      const emptyGroups = groups.map(() => [
        { id: "", name: "", position: "" },
        { id: "", name: "", position: "" },
      ]);
      handleSaveGroups(emptyGroups);
    }
  };

  const handleEditEmployee = (
    groupIndex: number,
    position: "first" | "second"
  ) => {
    console.log("✏️ Editando:", { groupIndex, position });
    setEditingGroup(groupIndex);
    setEditingPosition(position);
    setSelectedEmployeeId("");
  };

  const handleConfirmSelection = async () => {
    if (editingGroup === null || editingPosition === null) return;

    if (!selectedEmployeeId) {
      setMessage({ type: "error", text: "Selecione um funcionário!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const selectedIdStr = String(selectedEmployeeId);
    const employee = employees.find((e) => String(e.id) === selectedIdStr);

    if (!employee) {
      setMessage({ type: "error", text: "Funcionário não encontrado!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    // Verificar duplicidade
    let duplicateGroupIndex = -1;
    for (let i = 0; i < groups.length; i++) {
      if (i === editingGroup) continue;
      if (
        String(groups[i][0]?.id) === selectedIdStr ||
        String(groups[i][1]?.id) === selectedIdStr
      ) {
        duplicateGroupIndex = i;
        break;
      }
    }

    if (duplicateGroupIndex !== -1) {
      setMessage({
        type: "error",
        text: `⚠️ ${employee.name} já está no Grupo ${
          duplicateGroupIndex + 1
        }!`,
      });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    // Criar novos grupos
    const newGroups = JSON.parse(JSON.stringify(groups));
    const employeeData = {
      id: String(employee.id),
      name: employee.name,
      position: employee.position,
      preference: employee.preference || "both",
      status: employee.status,
    };

    if (editingPosition === "first") {
      newGroups[editingGroup][0] = employeeData;
    } else {
      newGroups[editingGroup][1] = employeeData;
    }

    await handleSaveGroups(newGroups);

    setEditingGroup(null);
    setEditingPosition(null);
    setSelectedEmployeeId("");

    setMessage({
      type: "success",
      text: `${employee.name} adicionado ao Grupo ${editingGroup + 1}!`,
    });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleCancelEdit = () => {
    setEditingGroup(null);
    setEditingPosition(null);
    setSelectedEmployeeId("");
  };

  const getEmployeeName = (emp: any) => {
    if (!emp || !emp.id || emp.id === "") return "➕ Clique para adicionar";
    return `${emp.name} (${emp.position})`;
  };

  const getEmployeePreference = (emp: any) => {
    if (!emp || !emp.id) return "";
    switch (emp.preference) {
      case "friday":
        return "🌙 Sexta";
      case "saturday":
        return "⭐ Sábado";
      default:
        return "📅 Ambos";
    }
  };

  if (loading || !dataLoaded) {
    return (
      <div>
        <Header />
        <div className={styles.container}>
          <div className={styles.loading}>Carregando dados...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <PageHeader
          icon="🔧"
          title="Grupos Fixos"
          subtitle="Crie e edite manualmente as duplas da escala"
          showBackButton={true}
          backTo="/"
        />

        {message && (
          <div className={`${styles.message} ${styles[message.type]}`}>
            {message.text}
          </div>
        )}

        <div className={styles.infoBox}>
          💡 <strong>Como funciona:</strong> Clique em "➕ Clique para
          adicionar", selecione um funcionário na lista e clique em "💾 Salvar".
          Os dados são salvos no banco de dados.
        </div>

        {isAdmin && (
          <div className={styles.actionsBar}>
            <button
              onClick={handleAddGroup}
              disabled={saving}
              className={styles.addGroupBtn}
            >
              + Adicionar Grupo
            </button>
            <button
              onClick={handleClearAllGroups}
              disabled={saving}
              className={styles.clearBtn}
            >
              🗑️ Limpar Todos os Grupos
            </button>
          </div>
        )}

        <div className={styles.groupsContainer}>
          {groups.map((group, groupIndex) => (
            <div key={groupIndex} className={styles.groupCard}>
              <div className={styles.groupHeader}>
                <span className={styles.groupBadge}>
                  Grupo {groupIndex + 1}
                </span>
                {isAdmin && groups.length > 1 && (
                  <button
                    onClick={() => handleRemoveGroup(groupIndex)}
                    disabled={saving}
                    className={styles.removeGroupBtn}
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className={styles.groupBody}>
                {/* Funcionário 1 (Diurno) */}
                <div className={styles.member}>
                  <span className={styles.memberIcon}>🌞</span>
                  <div className={styles.memberInfo}>
                    {editingGroup === groupIndex &&
                    editingPosition === "first" ? (
                      <div className={styles.editContainer}>
                        <select
                          value={selectedEmployeeId}
                          onChange={(e) =>
                            setSelectedEmployeeId(e.target.value)
                          }
                          className={styles.selectInline}
                        >
                          <option value="">Selecione um funcionário...</option>
                          {getAvailableEmployeesForSwap(
                            groups,
                            groupIndex,
                            "first"
                          ).map((emp) => (
                            <option key={emp.id} value={String(emp.id)}>
                              {emp.name} - {emp.position}{" "}
                              {getEmployeePreference(emp)}
                            </option>
                          ))}
                        </select>
                        <div className={styles.editButtons}>
                          <button
                            onClick={handleConfirmSelection}
                            disabled={saving}
                            className={styles.saveEditBtn}
                          >
                            💾 Salvar
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className={styles.cancelEditBtn}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span
                          className={styles.employeeName}
                          onClick={() =>
                            isAdmin && handleEditEmployee(groupIndex, "first")
                          }
                        >
                          {getEmployeeName(group[0])}
                        </span>
                        <span className={styles.memberPref}>
                          {getEmployeePreference(group[0])}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className={styles.vs}>VS</div>

                {/* Funcionário 2 (Noturno) */}
                <div className={styles.member}>
                  <span className={styles.memberIcon}>🌙</span>
                  <div className={styles.memberInfo}>
                    {editingGroup === groupIndex &&
                    editingPosition === "second" ? (
                      <div className={styles.editContainer}>
                        <select
                          value={selectedEmployeeId}
                          onChange={(e) =>
                            setSelectedEmployeeId(e.target.value)
                          }
                          className={styles.selectInline}
                        >
                          <option value="">Selecione um funcionário...</option>
                          {getAvailableEmployeesForSwap(
                            groups,
                            groupIndex,
                            "second"
                          ).map((emp) => (
                            <option key={emp.id} value={String(emp.id)}>
                              {emp.name} - {emp.position}{" "}
                              {getEmployeePreference(emp)}
                            </option>
                          ))}
                        </select>
                        <div className={styles.editButtons}>
                          <button
                            onClick={handleConfirmSelection}
                            disabled={saving}
                            className={styles.saveEditBtn}
                          >
                            💾 Salvar
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className={styles.cancelEditBtn}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span
                          className={styles.employeeName}
                          onClick={() =>
                            isAdmin && handleEditEmployee(groupIndex, "second")
                          }
                        >
                          {getEmployeeName(group[1])}
                        </span>
                        <span className={styles.memberPref}>
                          {getEmployeePreference(group[1])}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Funcionários sem dupla */}
        {leftoverEmployees.length > 0 && (
          <div className={styles.leftoverSection}>
            <h3>⚠️ Funcionários sem dupla ({leftoverEmployees.length})</h3>
            <div className={styles.leftoverList}>
              {leftoverEmployees.map((emp) => (
                <div key={emp.id} className={styles.leftoverItem}>
                  <span className={styles.leftoverName}>{emp.name}</span>
                  <span className={styles.leftoverPosition}>
                    ({emp.position})
                  </span>
                  <span className={styles.leftoverPreference}>
                    {getEmployeePreference(emp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {leftoverEmployees.length === 0 &&
          groups.some((g) => g[0]?.id && g[1]?.id) && (
            <div className={styles.successBox}>
              ✅ Todos os funcionários estão alocados em grupos!
            </div>
          )}
      </div>
    </div>
  );
};

export default FixedGroups;
