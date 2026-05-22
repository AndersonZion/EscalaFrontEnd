import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  icon?: string;
  showBackButton?: boolean;
  backTo?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  icon = "📄",
  showBackButton = true,
  backTo = "/",
}) => {
  const navigate = useNavigate();

  return (
    <div className={styles.headerSection}>
      {showBackButton && (
        <button onClick={() => navigate(backTo)} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>
      )}
      <div className={styles.header}>
        <h1>
          {icon} {title}
        </h1>
        <p>{subtitle}</p>
      </div>
      {showBackButton && <div className={styles.headerPlaceholder}></div>}
    </div>
  );
};

export default PageHeader;
