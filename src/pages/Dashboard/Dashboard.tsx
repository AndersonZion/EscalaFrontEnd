import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Dashboard.module.css";
import Header from "../../components/Header/Header";
import { useAuth } from "../../contexts/AuthContext";

const Dashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <div className={styles.welcomeSection}>
          <h1>Bem-vindo, {user?.name}!</h1>
          <p>Gerencie as escalas da sua equipe de forma simples e eficiente.</p>
        </div>
        <div className={styles.grid}>
          <div className={styles.card} onClick={() => navigate("/schedule")}>
            <div className={styles.cardIcon}>📅</div>
            <h3>Gerenciar Escalas</h3>
            <p>Visualize e edite as escalas de trabalho</p>
            <button className={styles.cardBtn}>Acessar →</button>
          </div>
          <div className={styles.card} onClick={() => navigate("/employees")}>
            <div className={styles.cardIcon}>👥</div>
            <h3>Equipe</h3>
            <p>Veja todos os funcionários disponíveis</p>
            <button className={styles.cardBtn}>Ver todos →</button>
          </div>
          <div className={styles.card} onClick={() => navigate("/preferences")}>
            <div className={styles.cardIcon}>⭐</div>
            <h3>Preferências</h3>
            <p>Defina disponibilidade de sexta e sábado</p>
            <button className={styles.cardBtn}>Gerenciar →</button>
          </div>
          {isAdmin && (
            <div
              className={styles.card}
              onClick={() => navigate("/incompatibilities")}
            >
              <div className={styles.cardIcon}>🚫</div>
              <h3>Incompatibilidades</h3>
              <p>Gerencie duplas que não podem trabalhar juntas</p>
              <button className={styles.cardBtn}>Gerenciar →</button>
            </div>
          )}
          <div
            className={styles.card}
            onClick={() => navigate("/fixed-groups")}
          >
            <div className={styles.cardIcon}>🔧</div>
            <h3>Grupos Fixos</h3>
            <p>Edite as duplas permanentemente</p>
            <button className={styles.cardBtn}>Gerenciar →</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
