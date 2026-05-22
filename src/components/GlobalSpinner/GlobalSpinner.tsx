import React, { useState, useEffect } from "react";
import { subscribeToLoading } from "../../services/api";
import styles from "./GlobalSpinner.module.css";

const GlobalSpinner: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToLoading((loading) => {
      setIsLoading(loading);
    });
    return unsubscribe;
  }, []);

  if (!isLoading) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.spinnerContainer}>
        <div className={styles.spinner}></div>
        <p className={styles.text}>Carregando...</p>
      </div>
    </div>
  );
};

export default GlobalSpinner;
