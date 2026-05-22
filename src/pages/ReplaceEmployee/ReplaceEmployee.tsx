import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useSchedule } from "../../contexts/ScheduleContext";
import Header from "../../components/Header/Header";
import PageHeader from "../../components/PageHeader/PageHeader";
import styles from "./ReplaceEmployee.module.css";

const ReplaceEmployee: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { employees, loadEmployees, replaceEmployee, loading } = useSchedule();

  const [oldEmployeeId, setOldEmployeeId] = useState("");
  const [newEmployeeId, setNewEmployeeId] = useState("");
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );
  const [preview, setPreview] = useState<any>(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const activeEmployees = employees.filter((e) => e.status === "active");
  const inactiveEmployees = employees.filter((e) => e.status === "inactive");

  const handlePreview = () => {
    if (!oldEmployeeId || !newEmployeeId) {
      setMessage({ type: "error", text: "Selecione ambos os funcionários!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const oldEmp = employees.find(
      (e) => String(e.id) === String(oldEmployeeId)
    );
    const newEmp = employees.find(
      (e) => String(e.id) === String(newEmployeeId)
    );

    if (!oldEmp || !newEmp) {
      setMessage({ type: "error", text: "Funcionário não encontrado!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setPreview({ oldEmp, newEmp });
  };

  const handleReplace = async () => {
    if (!oldEmployeeId || !newEmployeeId) return;

    const oldEmp = employees.find(
      (e) => String(e.id) === String(oldEmployeeId)
    );
    const newEmp = employees.find(
      (e) => String(e.id) === String(newEmployeeId)
    );

    if (!oldEmp || !newEmp) {
      setMessage({ type: "error", text: "Funcionário não encontrado!" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    // Validação: verificar se o novo funcionário está ativo
    if (newEmp.status !== "active") {
      setMessage({
        type: "error",
        text: `❌ O novo funcionário ${newEmp.name} deve estar com status ATIVO! Status atual: ${newEmp.status}`,
      });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    // Confirmar com o usuário
    if (
      window.confirm(
        `⚠️ ATENÇÃO: Esta ação irá substituir PERMANENTEMENTE\n\n` +
          `${oldEmp.name} → ${newEmp.name}\n\n` +
          `- Escalas passadas NÃO serão alteradas\n` +
          `- Escalas futuras usarão o novo funcionário\n` +
          `- Grupos fixos serão atualizados automaticamente\n` +
          `- ${oldEmp.name} será marcado como INATIVO\n\n` +
          `Deseja continuar?`
      )
    ) {
      try {
        await replaceEmployee(oldEmployeeId, newEmployeeId);
        setMessage({
          type: "success",
          text: `✅ ${oldEmp.name} substituído por ${newEmp.name} com sucesso!`,
        });
        setTimeout(() => setMessage(null), 5000);
        setOldEmployeeId("");
        setNewEmployeeId("");
        setPreview(null);
        await loadEmployees();
      } catch (error: any) {
        setMessage({
          type: "error",
          text: error.message || "Erro ao substituir funcionário",
        });
        setTimeout(() => setMessage(null), 5000);
      }
    }
  };

  if (!isAdmin) {
    return (
      <div>
        <Header />
        <div className={styles.container}>
          <div className={styles.infoBox}>
            Apenas administradores podem substituir funcionários.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Voltar para Dashboard
        </button>

        <PageHeader
          icon="🔄"
          title="Substituição de Funcionário"
          subtitle="Substitua um funcionário permanentemente (apenas escalas futuras)"
          showBackButton={false}
        />

        {message && (
          <div className={`${styles.message} ${styles[message.type]}`}>
            {message.text}
          </div>
        )}

        <div className={styles.infoBox}>
          💡 <strong>Como funciona:</strong>
          <ul>
            <li>✅ A substituição afeta apenas escalas FUTURAS</li>
            <li>✅ Escalas passadas NÃO são alteradas</li>
            <li>✅ Grupos fixos são atualizados automaticamente</li>
            <li>✅ O funcionário removido permanece no histórico</li>
            <li>✅ O novo funcionário assume todas as posições</li>
          </ul>
        </div>

        <div className={styles.formCard}>
          <h3>🔄 Selecionar Funcionários</h3>

          <div className={styles.formGroup}>
            <label>Funcionário a ser SUBSTITUÍDO (removido da empresa)</label>
            <select
              value={oldEmployeeId}
              onChange={(e) => setOldEmployeeId(e.target.value)}
              className={styles.select}
            >
              <option value="">Selecione...</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.position} (
                  {emp.status === "active" ? "✅ Ativo" : "❌ Inativo"})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Novo Funcionário (substituto)</label>
            <select
              value={newEmployeeId}
              onChange={(e) => setNewEmployeeId(e.target.value)}
              className={styles.select}
              disabled={!oldEmployeeId}
            >
              <option value="">Selecione...</option>
              {activeEmployees
                .filter((e) => String(e.id) !== String(oldEmployeeId))
                .map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} - {emp.position}
                  </option>
                ))}
            </select>
          </div>

          <div className={styles.buttons}>
            <button onClick={handlePreview} className={styles.previewBtn}>
              👁️ Visualizar
            </button>
            <button
              onClick={handleReplace}
              disabled={!preview}
              className={styles.replaceBtn}
            >
              🔄 Confirmar Substituição
            </button>
          </div>
        </div>

        {preview && (
          <div className={styles.previewCard}>
            <h3>📋 Prévia da Substituição</h3>
            <div className={styles.previewContent}>
              <div className={styles.oldEmployee}>
                <span className={styles.label}></span>
                <div className={styles.employeeBox}>
                  <span className={styles.employeeName}>
                    {preview.oldEmp?.name}
                  </span>
                  <span className={styles.employeePosition}>
                    {preview.oldEmp?.position}
                  </span>
                  <span className={styles.employeeStatus}>
                    ❌ Será substituído
                  </span>
                </div>
              </div>
              <div className={styles.arrow}>→</div>
              <div className={styles.newEmployee}>
                <span className={styles.label}></span>
                <div className={styles.employeeBox}>
                  <span className={styles.employeeName}>
                    {preview.newEmp?.name}
                  </span>
                  <span className={styles.employeePosition}>
                    {preview.newEmp?.position}
                  </span>
                  <span className={styles.employeeStatus}>
                    ✅ Assumirá a vaga
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.previewNote}>
              <p>📅 Escalas passadas: Mantêm {preview.oldEmp?.name}</p>
              <p>📅 Escalas futuras: Usarão {preview.newEmp?.name}</p>
              <p>🔧 Grupos fixos: Serão atualizados automaticamente</p>
            </div>
          </div>
        )}

        {inactiveEmployees.length > 0 && (
          <div className={styles.infoBox}>
            💡 Funcionários inativos disponíveis para substituição:{" "}
            {inactiveEmployees.map((e) => e.name).join(", ")}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReplaceEmployee;
