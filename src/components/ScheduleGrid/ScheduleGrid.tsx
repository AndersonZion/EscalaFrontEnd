import React, { useState, useEffect } from "react";
import { format, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./ScheduleGrid.module.css";

interface ScheduleGridProps {
  date: Date;
}

const ScheduleGrid: React.FC<ScheduleGridProps> = ({ date }) => {
  const {
    getSchedulesByDate,
    getEmployeeById,
    updateSchedule,
    employees,
    loadSchedule,
  } = useSchedule();
  const { isAdmin } = useAuth();
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<{
    scheduleId: string;
    show: boolean;
  }>({ scheduleId: "", show: false });

  const dateStr = format(date, "yyyy-MM-dd");
  const dayName = format(date, "EEEE", { locale: ptBR });

  // Função para buscar funcionário (com fallback para cache)
  const getEmployee = (id: string) => {
    // Primeiro tenta pelo contexto
    let emp = getEmployeeById(id);

    // Se não encontrar, busca no cache do localStorage
    if (!emp) {
      const cached = localStorage.getItem("employees_cache");
      if (cached) {
        const employeesList = JSON.parse(cached);
        emp = employeesList.find((e: any) => String(e.id) === String(id));
        if (emp) {
          console.log(`📦 Funcionário ${id} encontrado no cache:`, emp.name);
        }
      }
    }

    return emp;
  };

  // Buscar escalas para esta data específica
  const daySchedules = getSchedulesByDate(dateStr);

  console.log(`📅 Buscando escalas para ${dateStr}:`, daySchedules.length);

  const isWorkDay = () => {
    const dayOfWeek = getDay(date);
    return dayOfWeek === 5 || dayOfWeek === 6;
  };

  const handleUpdateNote = async (scheduleId: string, note: string) => {
    await updateSchedule(scheduleId, "", note);
    setEditingNote(null);
    await loadSchedule(date.getFullYear(), date.getMonth() + 1);
  };

  const handleEmployeeChange = async (
    scheduleId: string,
    employeeId: string
  ) => {
    await updateSchedule(scheduleId, employeeId);
    setSelectedEmployee({ scheduleId: "", show: false });
    await loadSchedule(date.getFullYear(), date.getMonth() + 1);
  };

  if (!isWorkDay()) {
    return (
      <div className={styles.emptyState}>
        <p>
          📅 {format(date, "dd/MM/yyyy")} - {dayName}
        </p>
        <p className={styles.note}>
          As escalas são geradas apenas para Sextas e Sábados.
        </p>
        <p className={styles.note}>
          Selecione uma sexta ou sábado no calendário para ver a escala.
        </p>
      </div>
    );
  }

  if (daySchedules.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>
          📅 {format(date, "dd/MM/yyyy")} - {dayName}
        </p>
        <p className={styles.note}>Não há escalas para este dia.</p>
        <p className={styles.note}>
          Clique em "Gerar Escala do Mês" para criar as escalas.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.scheduleGrid}>
      <h3 className={styles.title}>
        📅 Escala para {dayName} - {format(date, "dd/MM/yyyy")}
      </h3>
      <div className={styles.grid}>
        {daySchedules.map((schedule) => {
          const employee = getEmployee(schedule.employeeId);
          const otherEmployees = employees.filter(
            (emp) => emp.id !== schedule.employeeId
          );

          return (
            <div key={schedule.id} className={styles.card}>
              <div className={styles.shiftBadge}>
                {schedule.shift === "day"
                  ? "🌞 Turno Diurno"
                  : "🌙 Turno Noturno"}
              </div>
              <div className={styles.employeeInfo}>
                <div className={styles.employeeName}>
                  {employee?.name ||
                    schedule.employee_name ||
                    `ID: ${schedule.employeeId}`}
                </div>
                <div className={styles.employeePosition}>
                  {employee?.position || schedule.position || ""}
                </div>
                {employee?.preference && (
                  <div className={styles.preferenceBadge}>
                    {employee.preference === "friday" && "🌙 Prefere Sexta"}
                    {employee.preference === "saturday" && "⭐ Prefere Sábado"}
                    {employee.preference === "both" && "📅 Disponível ambos"}
                  </div>
                )}
              </div>
              {isAdmin && (
                <>
                  <div className={styles.actions}>
                    <button
                      className={styles.changeEmployeeBtn}
                      onClick={() =>
                        setSelectedEmployee({
                          scheduleId: schedule.id,
                          show: true,
                        })
                      }
                    >
                      🔄 Trocar Funcionário
                    </button>

                    {selectedEmployee.show &&
                      selectedEmployee.scheduleId === schedule.id && (
                        <div className={styles.employeeSelect}>
                          <select
                            onChange={(e) =>
                              handleEmployeeChange(schedule.id, e.target.value)
                            }
                            defaultValue=""
                            className={styles.select}
                          >
                            <option value="">
                              Selecione um funcionário...
                            </option>
                            {otherEmployees.map((emp) => (
                              <option key={emp.id} value={emp.id}>
                                {emp.name} - {emp.position} (
                                {emp.preference || "both"})
                              </option>
                            ))}
                          </select>
                          <button
                            className={styles.cancelSelectBtn}
                            onClick={() =>
                              setSelectedEmployee({
                                scheduleId: "",
                                show: false,
                              })
                            }
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                  </div>

                  <div className={styles.notes}>
                    {editingNote === schedule.id ? (
                      <input
                        type="text"
                        defaultValue={schedule.notes}
                        onBlur={(e) =>
                          handleUpdateNote(schedule.id, e.target.value)
                        }
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            handleUpdateNote(
                              schedule.id,
                              e.currentTarget.value
                            );
                          }
                        }}
                        autoFocus
                        className={styles.noteInput}
                      />
                    ) : (
                      <div
                        className={styles.noteText}
                        onClick={() => setEditingNote(schedule.id)}
                      >
                        📝 {schedule.notes || "Clique para adicionar nota"}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ScheduleGrid;
