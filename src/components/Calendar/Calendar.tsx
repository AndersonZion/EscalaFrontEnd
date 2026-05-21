import React, { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  getDay,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import {
  getGroupsForMonth,
  getGroupSequence,
} from "../../utils/scheduleGenerator";
import Modal from "../Modal/Modal";
import ManualGroupStartModal from "../ManualGroupStartModal/ManualGroupStartModal";
import styles from "./Calendar.module.css";

interface CalendarProps {
  onDateSelect?: (date: Date) => void;
  selectedDate?: Date;
}

const Calendar: React.FC<CalendarProps> = ({ onDateSelect, selectedDate }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isManualStartModalOpen, setIsManualStartModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const {
    getSchedulesByDate,
    generateAndSaveSchedule,
    employees,
    getWorkDaysOfMonth,
    loadScheduleForYearMonth,
    hasSavedSchedule,
    schedules,
  } = useSchedule();
  const { isAdmin } = useAuth();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });
  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const hasSchedule = hasSavedSchedule(year, month);

  // Verificar se o mês atual tem escala carregada
  const hasValidSchedule = useMemo(() => {
    const monthSchedules = schedules.filter((s) => {
      if (!s.date) return false;
      const date = new Date(s.date);
      return (
        date.getFullYear() === year && date.getMonth() === month && s.employeeId
      );
    });
    return monthSchedules.length > 0;
  }, [schedules, year, month]);

  const nextMonth = () => {
    const newDate = addMonths(currentMonth, 1);
    setCurrentMonth(newDate);
    loadScheduleForYearMonth(newDate.getFullYear(), newDate.getMonth());
  };

  const prevMonth = () => {
    const newDate = subMonths(currentMonth, 1);
    setCurrentMonth(newDate);
    loadScheduleForYearMonth(newDate.getFullYear(), newDate.getMonth());
  };

  const handleGenerateSchedule = async () => {
    if (!isAdmin) return;
    setIsGenerating(true);
    try {
      await generateAndSaveSchedule(year, month);
      alert(
        `✅ Escala de ${format(currentMonth, "MMMM/yyyy")} gerada com sucesso!`
      );
      // Recarregar a escala gerada
      loadScheduleForYearMonth(year, month);
    } catch (error) {
      alert("❌ Erro ao gerar escala. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShowDetails = () => setIsModalOpen(true);
  const handleOpenManualStart = () => setIsManualStartModalOpen(true);

  const getDaySchedule = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return getSchedulesByDate(dateStr);
  };

  const isWorkDay = (date: Date) => {
    const dayOfWeek = getDay(date);
    return dayOfWeek === 5 || dayOfWeek === 6;
  };

  const getWorkDaysCount = () => {
    return calendarDays.filter(
      (day) => isWorkDay(day) && isSameMonth(day, currentMonth)
    ).length;
  };

  const renderModalContent = () => {
    const groups = getGroupsForMonth(year, month, employees);
    const workDays = getWorkDaysOfMonth(year, month);

    if (!groups || groups.length === 0) {
      return (
        <div className={styles.modalEmpty}>
          <p>Nenhum grupo gerado para este mês ainda.</p>
          <p>Clique em "Gerar Escala do Mês" para criar os grupos.</p>
        </div>
      );
    }

    const sequence = getGroupSequence(groups, workDays.length);

    return (
      <div className={styles.modalTwoColumns}>
        <div className={styles.modalColumn}>
          <div className={styles.groupsSummary}>
            <h3>📋 Grupos Formados</h3>
            <div className={styles.groupsCards}>
              {groups.map((group, idx) => (
                <div key={idx} className={styles.groupCard}>
                  <div className={styles.groupCardHeader}>
                    <span className={styles.groupCardBadge}>
                      Grupo {idx + 1}
                    </span>
                  </div>
                  <div className={styles.groupCardBody}>
                    <div className={styles.groupCardMember}>
                      <span className={styles.memberIcon}>🌞</span>
                      <div className={styles.memberInfo}>
                        <span className={styles.memberName}>
                          {group[0]?.name}
                        </span>
                        <span className={styles.memberPosition}>
                          {group[0]?.position}
                        </span>
                      </div>
                    </div>
                    <div className={styles.groupCardDivider}>vs</div>
                    <div className={styles.groupCardMember}>
                      <span className={styles.memberIcon}>🌙</span>
                      <div className={styles.memberInfo}>
                        <span className={styles.memberName}>
                          {group[1]?.name}
                        </span>
                        <span className={styles.memberPosition}>
                          {group[1]?.position}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.modalColumn}>
          <div className={styles.sequenceSummary}>
            <h3>🔄 Sequência do Ciclo</h3>
            <p className={styles.sequenceInfo}>
              Total de dias: <strong>{workDays.length}</strong>
            </p>
            <div className={styles.sequenceCards}>
              {sequence.map((item, idx) => (
                <div key={idx} className={styles.sequenceCard}>
                  <div className={styles.sequenceCardNumber}>
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <div className={styles.sequenceCardContent}>
                    <div className={styles.sequenceCardGroup}>
                      <span className={styles.sequenceCardBadge}>
                        Grupo {item.groupIndex + 1}
                      </span>
                    </div>
                    <div className={styles.sequenceCardMembers}>
                      <div className={styles.sequenceCardMember}>
                        <span>🌞</span>
                        <span>{item.dayGroup.name.split(" ")[0]}</span>
                      </div>
                      <span className={styles.sequenceCardArrow}>→</span>
                      <div className={styles.sequenceCardMember}>
                        <span>🌙</span>
                        <span>{item.nightGroup.name.split(" ")[0]}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.modalFooter}>
          <p className={styles.modalNote}>
            💡 Os grupos rotacionam a cada mês para evitar repetição das mesmas
            duplas.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <button onClick={prevMonth} className={styles.navBtn}>
          ←
        </button>
        <h2 className={styles.monthTitle}>
          {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
          {hasValidSchedule && (
            <span className={styles.savedBadge}>💾 Salvo</span>
          )}
        </h2>
        <button onClick={nextMonth} className={styles.navBtn}>
          →
        </button>
      </div>

      <div className={styles.workDaysInfo}>
        <span className={styles.workDaysBadge}>
          📅 Dias de trabalho: {getWorkDaysCount()} dias (apenas Sextas e
          Sábados)
        </span>
      </div>

      {isAdmin && (
        <div className={styles.actionsSection}>
          {!hasValidSchedule ? (
            <button
              onClick={handleGenerateSchedule}
              disabled={isGenerating}
              className={styles.generateBtn}
            >
              {isGenerating ? "⏳ Gerando..." : "🎲 Gerar Escala do Mês"}
            </button>
          ) : (
            <button
              onClick={handleGenerateSchedule}
              disabled={isGenerating}
              className={styles.regenerateBtn}
            >
              {isGenerating ? "⏳ Regenerando..." : "🔄 Regenerar Escala"}
            </button>
          )}
          {hasValidSchedule && (
            <button onClick={handleShowDetails} className={styles.detailsBtn}>
              📋 Detalhes dos Grupos
            </button>
          )}
          <button
            onClick={handleOpenManualStart}
            className={styles.manualStartBtn}
          >
            🎯 Definir Início da Dupla
          </button>
        </div>
      )}

      {!hasValidSchedule && isAdmin && (
        <div className={styles.emptyScheduleMessage}>
          ⚡ Nenhuma escala gerada para este mês. Clique em "Gerar Escala do
          Mês" para criar.
        </div>
      )}

      {!hasValidSchedule && !isAdmin && (
        <div className={styles.emptyScheduleMessage}>
          📅 Nenhuma escala disponível para este mês.
        </div>
      )}

      <div className={styles.weekDays}>
        {weekDays.map((day) => (
          <div
            key={day}
            className={`${styles.weekDay} ${
              day === "Sex" || day === "Sáb" ? styles.workDayHeader : ""
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className={styles.days}>
        {calendarDays.map((day, index) => {
          const schedulesForDay = getDaySchedule(day);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const workDay = isWorkDay(day);
          const showScheduleCount =
            workDay && isCurrentMonth && schedulesForDay.length > 0;
          const showNoSchedule =
            workDay &&
            isCurrentMonth &&
            schedulesForDay.length === 0 &&
            hasValidSchedule;
          const showNonWorkDay = !workDay && isCurrentMonth;

          return (
            <div
              key={index}
              className={`${styles.day} ${
                !isCurrentMonth ? styles.otherMonth : ""
              } ${isSelected ? styles.selected : ""} ${
                workDay && isCurrentMonth ? styles.workDay : ""
              } ${!workDay && isCurrentMonth ? styles.nonWorkDay : ""}`}
              onClick={() => onDateSelect?.(day)}
            >
              <div className={styles.dayNumber}>{format(day, "d")}</div>
              {showScheduleCount && (
                <div className={styles.scheduleCount}>
                  {schedulesForDay.length} turno(s)
                </div>
              )}
              {showNoSchedule && (
                <div className={styles.noSchedule}>Sem escala</div>
              )}
              {showNonWorkDay && <div className={styles.noWorkDay}>—</div>}
              {!hasValidSchedule && workDay && isCurrentMonth && (
                <div className={styles.noSchedule}>Gerar escala</div>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <div
            className={`${styles.legendColor} ${styles.workDayLegend}`}
          ></div>
          <span>Dias com trabalho (Sexta/Sábado)</span>
        </div>
        <div className={styles.legendItem}>
          <div
            className={`${styles.legendColor} ${styles.nonWorkDayLegend}`}
          ></div>
          <span>Dias sem trabalho</span>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Detalhes da Escala - ${format(currentMonth, "MMMM yyyy", {
          locale: ptBR,
        })}`}
      >
        {renderModalContent()}
      </Modal>

      <ManualGroupStartModal
        isOpen={isManualStartModalOpen}
        onClose={() => setIsManualStartModalOpen(false)}
        initialDate={selectedDate}
      />
    </div>
  );
};

export default Calendar;
