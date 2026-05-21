import React, { useState } from "react";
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
    swapEmployees,
    updateSchedule,
    updateEmployeeInSchedule,
    employees,
  } = useSchedule();
  const { isAdmin } = useAuth();
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<{
    scheduleId: string;
    show: boolean;
  }>({ scheduleId: "", show: false });

  const dateStr = format(date, "yyyy-MM-dd");
  const schedules = getSchedulesByDate(dateStr);
  const dayName = format(date, "EEEE", { locale: ptBR });

  const isWorkDay = () => {
    const dayOfWeek = getDay(date);
    return dayOfWeek === 5 || dayOfWeek === 6;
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

  if (schedules.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>
          Não há escalas para {dayName}, {format(date, "dd/MM/yyyy")}.
        </p>
        <p className={styles.note}>
          Clique em "Regenerar Escala do Mês" para gerar as escalas.
        </p>
      </div>
    );
  }

  const handleDragStart = (scheduleId: string) => {
    if (!isAdmin) return;
    setDraggedItem(scheduleId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetScheduleId: string) => {
    if (!isAdmin || !draggedItem) return;
    swapEmployees(draggedItem, targetScheduleId);
    setDraggedItem(null);
  };

  const handleUpdateNote = (scheduleId: string, note: string) => {
    updateSchedule(scheduleId, { notes: note });
    setEditingNote(null);
  };

  const handleEmployeeChange = (scheduleId: string, employeeId: string) => {
    updateEmployeeInSchedule(scheduleId, employeeId);
    setSelectedEmployee({ scheduleId: "", show: false });
  };

  return (
    <div className={styles.scheduleGrid}>
      <h3 className={styles.title}>
        📅 Escala para {dayName} - {format(date, "dd/MM/yyyy")}
      </h3>
      <div className={styles.grid}>
        {schedules.map((schedule) => {
          const employee = getEmployeeById(schedule.employeeId);
          const otherEmployees = employees.filter(
            (emp) => emp.id !== schedule.employeeId
          );

          return (
            <div
              key={schedule.id}
              className={`${styles.card} ${
                draggedItem === schedule.id ? styles.dragging : ""
              }`}
              draggable={isAdmin}
              onDragStart={() => handleDragStart(schedule.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(schedule.id)}
            >
              <div className={styles.shiftBadge}>
                {schedule.shift === "day"
                  ? "🌞 Turno Diurno"
                  : "🌙 Turno Noturno"}
              </div>
              <div className={styles.employeeInfo}>
                <div className={styles.employeeName}>
                  {employee?.name || "Funcionário não encontrado"}
                </div>
                <div className={styles.employeePosition}>
                  {employee?.position}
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
                          if (e.key === "Enter")
                            handleUpdateNote(
                              schedule.id,
                              e.currentTarget.value
                            );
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
                  <div className={styles.dragHint}>
                    ⋮⋮ Arraste para trocar com outro turno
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
