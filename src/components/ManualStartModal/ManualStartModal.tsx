import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./ManualStartModal.module.css";

interface ManualStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: Date;
}

const ManualStartModal: React.FC<ManualStartModalProps> = ({
  isOpen,
  onClose,
  initialDate,
}) => {
  const { isAdmin } = useAuth();
  const {
    employees,
    loadFixedGroups,
    addManualStart,
    loadManualStarts,
    deleteManualStart,
  } = useSchedule();

  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<number>(-1);
  const [startDate, setStartDate] = useState(
    initialDate ? format(initialDate, "yyyy-MM-dd") : ""
  );
  const [manualStarts, setManualStarts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setLoading(true);
    try {
      const groupsData = await loadFixedGroups();
      setGroups(groupsData);

      const startsData = await loadManualStarts();
      setManualStarts(startsData);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddManualStart = async () => {
    if (selectedGroup === -1) {
      setMessage({ type: "error", text: "Selecione uma dupla!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    if (!startDate) {
      setMessage({ type: "error", text: "Selecione uma data!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const group = groups[selectedGroup];
    if (!group || !group[0] || !group[1]) {
      setMessage({ type: "error", text: "Dupla inválida!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setLoading(true);
    try {
      await addManualStart(group[0].id, group[1].id, startDate, "friday");
      await loadData();
      setSelectedGroup(-1);
      setStartDate("");
      setMessage({
        type: "success",
        text: "Início da dupla definido com sucesso!",
      });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: "error", text: "Erro ao definir início da dupla!" });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteManualStart = async (id: string) => {
    if (window.confirm("Remover esta configuração?")) {
      try {
        await deleteManualStart(id);
        await loadData();
        setMessage({ type: "success", text: "Configuração removida!" });
        setTimeout(() => setMessage(null), 3000);
      } catch (error) {
        setMessage({ type: "error", text: "Erro ao remover configuração!" });
        setTimeout(() => setMessage(null), 3000);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>🎯 Definir Início da Dupla</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className={styles.content}>
          {message && (
            <div className={`${styles.message} ${styles[message.type]}`}>
              {message.text}
            </div>
          )}

          <div className={styles.formGroup}>
            <label>Selecione a Dupla</label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(parseInt(e.target.value))}
              className={styles.select}
              disabled={!isAdmin}
            >
              <option value="-1">Selecione uma dupla...</option>
              {groups.map((group, idx) => (
                <option key={idx} value={idx}>
                  Grupo {idx + 1}: {group[0]?.name} / {group[1]?.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Data de Início</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={styles.input}
              disabled={!isAdmin}
              min={new Date().toISOString().split("T")[0]}
            />
            <small className={styles.helperText}>
              A escala começará com esta dupla na data selecionada (precisa ser
              Sexta ou Sábado)
            </small>
          </div>

          {isAdmin && (
            <button
              onClick={handleAddManualStart}
              disabled={loading || selectedGroup === -1 || !startDate}
              className={styles.addBtn}
            >
              {loading ? "Salvando..." : "💾 Salvar Configuração"}
            </button>
          )}

          {manualStarts.length > 0 && (
            <div className={styles.listSection}>
              <h3>📋 Configurações Atuais</h3>
              <div className={styles.manualStartsList}>
                {manualStarts.map((start) => {
                  const group = groups.find(
                    (g) =>
                      g[0]?.id === start.employee1_id &&
                      g[1]?.id === start.employee2_id
                  );
                  const groupIndex = groups.findIndex(
                    (g) =>
                      g[0]?.id === start.employee1_id &&
                      g[1]?.id === start.employee2_id
                  );
                  return (
                    <div key={start.id} className={styles.manualStartItem}>
                      <div className={styles.manualStartInfo}>
                        <span className={styles.startDate}>
                          📅 {format(new Date(start.start_date), "dd/MM/yyyy")}
                        </span>
                        <span className={styles.startGroup}>
                          👥 Grupo {groupIndex + 1}: {group?.[0]?.name} /{" "}
                          {group?.[1]?.name}
                        </span>
                      </div>
                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteManualStart(start.id)}
                          className={styles.deleteBtn}
                        >
                          ✕ Remover
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className={styles.infoBox}>
            💡 <strong>Como funciona:</strong> Ao definir uma dupla e uma data,
            a escala começará a partir desta dupla na data selecionada. Os dias
            anteriores ficarão sem escala.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualStartModal;
