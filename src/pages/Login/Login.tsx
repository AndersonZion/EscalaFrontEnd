import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./Login.module.css";

const Login: React.FC = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Evitar múltiplos envios
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        // Redirecionar apenas se o login foi bem-sucedido
        navigate("/");
      } else {
        // Exibir mensagem de erro
        setError(result.error || "E-mail ou senha inválidos");
      }
    } catch (err) {
      setError("Erro ao fazer login. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className={styles.header}>
          <h2>Sistema de Escala</h2>
          <p>Gerencie sua equipe de forma eficiente</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              E-mail
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
              placeholder="admin@exemplo.com"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Senha
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.input}
              placeholder="••••••"
              required
              disabled={isSubmitting}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            type="submit"
            disabled={loading || isSubmitting}
            className={styles.button}
          >
            {loading || isSubmitting ? "Entrando..." : "Entrar"}
          </button>

          <div className={styles.demoInfo}>
            <p>Credenciais de demonstração:</p>
            <p>Admin: admin@exemplo.com / admin123</p>
            <p>User: usuario@exemplo.com / user123</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
