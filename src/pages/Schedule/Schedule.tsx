import React, { useState } from "react";
import styles from "./Schedule.module.css";
import { useAuth } from "../../contexts/AuthContext";
import { useSchedule } from "../../contexts/ScheduleContext";
import Header from "../../components/Header/Header";
import PageHeader from "../../components/PageHeader/PageHeader";
import Calendar from "../../components/Calendar/Calendar";
import ScheduleGrid from "../../components/ScheduleGrid/ScheduleGrid";
import { useNavigate } from "react-router-dom";

const Schedule: React.FC = () => {
  const { isAdmin } = useAuth();
  const { generateSchedule, loadSchedule } = useSchedule();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const currentYear = selectedDate.getFullYear();
  const currentMonth = selectedDate.getMonth() + 1;

  const handleGenerateSchedule = async () => {
    setLoading(true);
    try {
      await generateSchedule(currentYear, currentMonth);
      await loadSchedule(currentYear, currentMonth);
      alert(
        `✅ Escala de ${selectedDate.toLocaleString("pt-BR", {
          month: "long",
          year: "numeric",
        })} gerada com sucesso!`
      );
    } catch (error) {
      alert("❌ Erro ao gerar escala. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <PageHeader
          icon="📅"
          title="Gerenciamento de Escalas"
          subtitle="Visualize e edite as escalas de trabalho da sua equipe"
          showBackButton={true}
          backTo="/"
        />

        <div className={styles.content}>
          <div className={styles.calendarSection}>
            <Calendar
              onDateSelect={setSelectedDate}
              selectedDate={selectedDate}
            />
          </div>

          <div className={styles.scheduleSection}>
            {selectedDate && (
              <>
                <ScheduleGrid date={selectedDate} />
                {!isAdmin && (
                  <div className={styles.infoBox}>
                    💡 Apenas administradores podem editar a escala.
                    Funcionários podem apenas visualizar.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Schedule;
