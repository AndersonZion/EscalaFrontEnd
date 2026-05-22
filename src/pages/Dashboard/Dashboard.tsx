import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header/Header";
import PageHeader from "../../components/PageHeader/PageHeader";
import styles from "./Dashboard.module.css";

const Dashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <PageHeader
          icon="🏠"
          title="Dashboard"
          subtitle={`Bem-vindo, ${user?.name}! Gerencie sua equipe de forma eficiente.`}
          showBackButton={false}
        />

        <div className={styles.grid}>
          {/* Funcionários */}
          <div className={styles.card} onClick={() => navigate("/employees")}>
            <div className={styles.cardIcon}>👥</div>
            <h3>Funcionários</h3>
            <p>Gerencie os colaboradores da sua equipe</p>
            <button className={styles.cardBtn}>Gerenciar →</button>
          </div>

          {/* Preferências */}
          <div className={styles.card} onClick={() => navigate("/preferences")}>
            <div className={styles.cardIcon}>⭐</div>
            <h3>Preferências</h3>
            <p>Defina disponibilidade de dias</p>
            <button className={styles.cardBtn}>Gerenciar →</button>
          </div>

          {/* Incompatibilidades */}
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

          {/* Grupos Fixos */}
          {isAdmin && (
            <div
              className={styles.card}
              onClick={() => navigate("/fixed-groups")}
            >
              <div className={styles.cardIcon}>🔧</div>
              <h3>Grupos Fixos</h3>
              <p>Edite as duplas permanentemente</p>
              <button className={styles.cardBtn}>Gerenciar →</button>
            </div>
          )}

          {/* Escalas */}
          <div className={styles.card} onClick={() => navigate("/schedule")}>
            <div className={styles.cardIcon}>📅</div>
            <h3>Escalas</h3>
            <p>Visualize e edite as escalas de trabalho</p>
            <button className={styles.cardBtn}>Visualizar →</button>
          </div>

          {/* Substituição de Funcionário - NOVO */}
          {isAdmin && (
            <div
              className={styles.card}
              onClick={() => navigate("/replace-employee")}
            >
              <div className={styles.cardIcon}>🔄</div>
              <h3>Substituir Funcionário</h3>
              <p>Substitua um funcionário permanentemente</p>
              <button className={styles.cardBtn}>Substituir →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
