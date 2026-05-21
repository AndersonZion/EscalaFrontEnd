import React, { useState } from "react";
import styles from "./Schedule.module.css";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header/Header";
import Calendar from "../../components/Calendar/Calendar";
import ScheduleGrid from "../../components/ScheduleGrid/ScheduleGrid";
import { useNavigate } from "react-router-dom";

const Schedule: React.FC = () => {
  const { isAdmin } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const navigate = useNavigate();

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>

        <div className={styles.header}>
          <h1>📅 Gerenciamento de Escalas</h1>
          <p>Visualize e edite as escalas de trabalho da sua equipe</p>
        </div>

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
