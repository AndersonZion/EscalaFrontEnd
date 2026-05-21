import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";
import { useAuth } from "../../contexts/AuthContext";
import LoginForm from "../../components/LoginForm/LoginForm";

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (email: string, password: string) => {
    const success = await login({ email, password });
    if (success) {
      navigate("/");
    } else {
      setError("E-mail ou senha inválidos");
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className={styles.header}>
          <h2>Sistema de Escala</h2>
          <p>Gerencie sua equipe de forma eficiente</p>
        </div>
        <LoginForm onSubmit={handleSubmit} error={error} />
      </div>
    </div>
  );
};

export default Login;
