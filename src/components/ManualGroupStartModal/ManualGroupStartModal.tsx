import React, { useState, useEffect } from "react";
import { format, addDays, getDay } from "date-fns";
import { useSchedule } from "../../contexts/ScheduleContext";
import styles from "./ManualGroupStartModal.module.css";

interface ManualGroupStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: Date;
}

// Função para encontrar o próximo dia útil (Sexta ou Sábado)
const getNextWorkDay = (date: Date): Date => {
  let nextDay = addDays(date, 1);
  let dayOfWeek = getDay(nextDay);
  // Enquanto não for Sexta (5) ou Sábado (6), avança um dia
  while (dayOfWeek !== 5 && dayOfWeek !== 6) {
    nextDay = addDays(nextDay, 1);
    dayOfWeek = getDay(nextDay);
  }
  return nextDay;
};

const ManualGroupStartModal: React.FC<ManualGroupStartModalProps> = ({
  isOpen,
  onClose,
  initialDate,
}) => {
  const {
    employees,
    addManualGroupStart,
    getManualGroupStarts,
    deleteManualGroupStart,
    getEmployeeById,
  } = useSchedule();

  const [employee1Id, setEmployee1Id] = useState("");
  const [employee2Id, setEmployee2Id] = useState("");
  const [startDate, setStartDate] = useState(
    initialDate ? format(initialDate, "yyyy-MM-dd") : ""
  );
  const [dayType, setDayType] = useState<"friday" | "saturday">("friday");
  const [existingStarts, setExistingStarts] = useState<any[]>([]);
  const [error, setError] = useState<string>("");
  const [warning, setWarning] = useState<string>("");

  const isCompatible = (emp1Id: string, emp2Id: string): boolean => {
    const emp1 = getEmployeeById(emp1Id);
    const emp2 = getEmployeeById(emp2Id);
    if (!emp1 || !emp2) return false;
    const emp1Incompatible = emp1.incompatibleWith || [];
    const emp2Incompatible = emp2.incompatibleWith || [];
    if (emp1Incompatible.includes(emp2Id)) return false;
    if (emp2Incompatible.includes(emp1Id)) return false;
    return true;
  };

  const isAvailableForDayType = (
    empId: string,
    dayTypeValue: "friday" | "saturday"
  ): boolean => {
    const emp = getEmployeeById(empId);
    if (!emp) return false;
    const preference = emp.preference || "both";
    if (dayTypeValue === "friday" && preference === "friday") return true;
    if (dayTypeValue === "saturday" && preference === "saturday") return true;
    if (preference === "both") return true;
    return false;
  };

  useEffect(() => {
    if (employee1Id && employee2Id) {
      if (!isCompatible(employee1Id, employee2Id)) {
        const emp1 = getEmployeeById(employee1Id);
        const emp2 = getEmployeeById(employee2Id);
        setError(`❌ ${emp1?.name} e ${emp2?.name} são INCOMPATÍVEIS!`);
      } else {
        setError("");
      }
      const emp1Available = isAvailableForDayType(employee1Id, dayType);
      const emp2Available = isAvailableForDayType(employee2Id, dayType);
      if (!emp1Available || !emp2Available) {
        const emp1 = getEmployeeById(employee1Id);
        const emp2 = getEmployeeById(employee2Id);
        const dayText = dayType === "friday" ? "Sexta-feira" : "Sábado";
        setWarning(
          `⚠️ ${!emp1Available ? emp1?.name : ""} ${
            !emp1Available && !emp2Available ? "e" : ""
          } ${
            !emp2Available ? emp2?.name : ""
          } não está disponível para ${dayText}`
        );
      } else {
        setWarning("");
      }
    }
  }, [employee1Id, employee2Id, dayType]);

  useEffect(() => {
    if (isOpen) {
      const starts = getManualGroupStarts();
      const enrichedStarts = starts.map((start) => {
        const configDate = new Date(start.startDate);
        const nextWorkDay = getNextWorkDay(configDate);
        return {
          ...start,
          employee1Name: getEmployeeById(start.employee1Id)?.name || "",
          employee2Name: getEmployeeById(start.employee2Id)?.name || "",
          configDate: configDate,
          startWorkDate: nextWorkDay,
        };
      });
      setExistingStarts(enrichedStarts);
    }
  }, [isOpen, getManualGroupStarts, getEmployeeById]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee1Id || !employee2Id || !startDate) {
      setError("❌ Preencha todos os campos");
      return;
    }
    if (!isCompatible(employee1Id, employee2Id)) {
      const emp1 = getEmployeeById(employee1Id);
      const emp2 = getEmployeeById(employee2Id);
      setError(`❌ ${emp1?.name} e ${emp2?.name} são INCOMPATÍVEIS!`);
      return;
    }
    const emp1Available = isAvailableForDayType(employee1Id, dayType);
    const emp2Available = isAvailableForDayType(employee2Id, dayType);
    if (!emp1Available || !emp2Available) {
      const dayText = dayType === "friday" ? "Sexta-feira" : "Sábado";
      setError(`❌ Funcionário não disponível para ${dayText}`);
      return;
    }
    const existingForDate = existingStarts.find(
      (s) => s.startDate === startDate
    );
    if (
      existingForDate &&
      !window.confirm(
        `Já existe configuração para ${format(
          new Date(startDate),
          "dd/MM/yyyy"
        )}. Substituir?`
      )
    ) {
      return;
    }
    addManualGroupStart({ employee1Id, employee2Id, startDate, dayType });
    setEmployee1Id("");
    setEmployee2Id("");
    setStartDate("");
    setDayType("friday");
    setError("");
    setWarning("");
    onClose();
    alert("✅ Configuração salva!");
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Remover esta configuração?")) {
      deleteManualGroupStart(id);
    }
  };

  const availableEmployees = employees.filter((e) => e.status === "active");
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
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>👤 Funcionário 1 (Turno Diurno) 🌞</label>
              <select
                value={employee1Id}
                onChange={(e) => setEmployee1Id(e.target.value)}
                required
                className={styles.select}
              >
                <option value="">Selecione...</option>
                {availableEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} - {emp.position}
                    {(emp.incompatibleWith || []).length > 0 && ` 🚫`}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>👤 Funcionário 2 (Turno Noturno) 🌙</label>
              <select
                value={employee2Id}
                onChange={(e) => setEmployee2Id(e.target.value)}
                required
                className={styles.select}
                disabled={!employee1Id}
              >
                <option value="">Selecione...</option>
                {availableEmployees
                  .filter((e) => e.id !== employee1Id)
                  .map((emp) => {
                    const compatible = isCompatible(employee1Id, emp.id);
                    return (
                      <option
                        key={emp.id}
                        value={emp.id}
                        disabled={!compatible}
                      >
                        {emp.name} - {emp.position}
                        {!compatible && ` (🚫 INCOMPATÍVEL)`}
                      </option>
                    );
                  })}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>📅 Data de Configuração</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className={styles.input}
              />
              <small className={styles.helperText}>
                A escala começará no próximo dia útil (Sexta ou Sábado)
              </small>
            </div>
            <div className={styles.formGroup}>
              <label>📌 Tipo do Dia</label>
              <div className={styles.radioGroup}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    value="friday"
                    checked={dayType === "friday"}
                    onChange={() => setDayType("friday")}
                  />
                  🌙 Sexta-feira
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    value="saturday"
                    checked={dayType === "saturday"}
                    onChange={() => setDayType("saturday")}
                  />
                  ⭐ Sábado
                </label>
              </div>
            </div>
            {error && <div className={styles.errorBox}>{error}</div>}
            {warning && <div className={styles.warningBox}>{warning}</div>}
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={!!error || !employee1Id || !employee2Id || !startDate}
            >
              💾 Salvar Configuração
            </button>
          </form>

          {existingStarts.length > 0 && (
            <div className={styles.existingStarts}>
              <h3>📋 Configurações Atuais</h3>
              <div className={styles.startsList}>
                {existingStarts.map((start) => (
                  <div key={start.id} className={styles.startItem}>
                    <div className={styles.startInfo}>
                      <div className={styles.startDateRow}>
                        <span className={styles.startDateLabel}>
                          📅 Configurado em:
                        </span>
                        <span className={styles.startDateValue}>
                          {format(start.configDate, "dd/MM/yyyy")}
                        </span>
                      </div>
                      <div className={styles.startDateRow}>
                        <span className={styles.startDateLabel}>
                          📅 Início na escala:
                        </span>
                        <span className={styles.startDateValue}>
                          {format(start.startWorkDate, "dd/MM/yyyy")}
                        </span>
                      </div>
                      <div className={styles.startGroup}>
                        👥 {start.employee1Name} / {start.employee2Name}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(start.id)}
                      className={styles.deleteBtn}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={styles.infoBox}>
            <strong>📌 Regras respeitadas:</strong>
            <ul>
              <li>✅ Incompatibilidades entre funcionários</li>
              <li>✅ Preferências de disponibilidade</li>
              <li>✅ Apenas funcionários ativos</li>
              <li>✅ A escala começa no próximo dia útil (Sexta/Sábado)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualGroupStartModal;
