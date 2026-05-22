import React, { useState, useEffect, useRef } from "react";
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
import ManualStartModal from "../ManualStartModal/ManualStartModal";
import styles from "./Calendar.module.css";

interface CalendarProps {
  onDateSelect?: (date: Date) => void;
  selectedDate?: Date;
}

const Calendar: React.FC<CalendarProps> = ({ onDateSelect, selectedDate }) => {
  const [isManualStartModalOpen, setIsManualStartModalOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [generating, setGenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const {
    getSchedulesByDate,
    schedules,
    loadSchedule,
    generateSchedule,
    deleteScheduleByMonth,
  } = useSchedule();
  const { isAdmin } = useAuth();
  const previousMonthRef = useRef<string>("");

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
  const month = currentMonth.getMonth() + 1;

  // Carregar escala apenas quando o mês mudar
  useEffect(() => {
    const monthKey = `${year}-${month}`;
    if (previousMonthRef.current !== monthKey) {
      previousMonthRef.current = monthKey;
      loadSchedule(year, month);
    }
  }, [year, month, loadSchedule]);

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleGenerateSchedule = async () => {
    if (!isAdmin) return;
    setGenerating(true);
    try {
      await generateSchedule(year, month);
      alert(
        `✅ Escala de ${format(currentMonth, "MMMM 'de' yyyy", {
          locale: ptBR,
        })} gerada com sucesso!`
      );
    } catch (error) {
      alert("❌ Erro ao gerar escala. Tente novamente.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteSchedule = async () => {
    if (!isAdmin) return;

    const confirmDelete = window.confirm(
      `⚠️ ATENÇÃO: Você está prestes a EXCLUIR TODA a escala de ${format(
        currentMonth,
        "MMMM 'de' yyyy",
        { locale: ptBR }
      )}.\n\nEsta ação não pode ser desfeita!\n\nDeseja continuar?`
    );

    if (!confirmDelete) return;

    setDeleting(true);
    try {
      await deleteScheduleByMonth(year, month);
      alert(
        `🗑️ Escala de ${format(currentMonth, "MMMM 'de' yyyy", {
          locale: ptBR,
        })} excluída com sucesso!`
      );
      // Recarregar a página para atualizar o calendário
      window.location.reload();
    } catch (error) {
      alert("❌ Erro ao excluir escala. Tente novamente.");
    } finally {
      setDeleting(false);
    }
  };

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

  const hasScheduleForMonth = schedules && schedules.length > 0;

  return (
    <>
      <div className={styles.calendar}>
        <div className={styles.header}>
          <button onClick={prevMonth} className={styles.navBtn}>
            ←
          </button>
          <h2 className={styles.monthTitle}>
            {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
            {hasScheduleForMonth && (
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
            <button
              onClick={handleGenerateSchedule}
              disabled={generating}
              className={styles.generateBtn}
            >
              {generating ? "⏳ Gerando..." : "🎲 Gerar Escala"}
            </button>
            {hasScheduleForMonth && (
              <button
                onClick={handleDeleteSchedule}
                disabled={deleting}
                className={styles.deleteBtn}
              >
                {deleting ? "⏳ Excluindo..." : "🗑️ Excluir Escala"}
              </button>
            )}
            <button
              onClick={() => setIsManualStartModalOpen(true)}
              className={styles.manualStartBtn}
            >
              🎯 Definir Início da Dupla
            </button>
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
              hasScheduleForMonth;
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
      </div>

      <ManualStartModal
        isOpen={isManualStartModalOpen}
        onClose={() => setIsManualStartModalOpen(false)}
        initialDate={selectedDate}
      />
    </>
  );
};

export default Calendar;
