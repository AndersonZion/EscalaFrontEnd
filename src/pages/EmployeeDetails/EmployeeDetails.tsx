import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header/Header";
import styles from "./EmployeeDetails.module.css";

const EmployeeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getEmployeeById, updateEmployee } = useSchedule();
  const { isAdmin } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});

  const employee = getEmployeeById(id || "");

  useEffect(() => {
    if (employee) setFormData(employee);
  }, [employee]);

  if (!employee) {
    return (
      <div>
        <Header />
        <div className={styles.container}>
          <div className={styles.errorState}>
            <h2>Funcionário não encontrado</h2>
            <button
              onClick={() => navigate("/EmployeeList")}
              className={styles.backBtn}
            >
              Voltar para lista
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    updateEmployee(employee.id, formData);
    setIsEditing(false);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "active":
        return (
          <span className={`${styles.badge} ${styles.active}`}>Ativo</span>
        );
      case "inactive":
        return (
          <span className={`${styles.badge} ${styles.inactive}`}>Inativo</span>
        );
      case "vacation":
        return (
          <span className={`${styles.badge} ${styles.vacation}`}>Férias</span>
        );
      default:
        return (
          <span className={`${styles.badge} ${styles.active}`}>Ativo</span>
        );
    }
  };

  const getShiftBadge = (shift?: string) => {
    switch (shift) {
      case "day":
        return <span className={styles.shiftBadge}>🌞 Diurno</span>;
      case "night":
        return <span className={styles.shiftBadge}>🌙 Noturno</span>;
      case "rotating":
        return <span className={styles.shiftBadge}>🔄 Rodízio</span>;
      default:
        return null;
    }
  };

  const getPreferenceBadge = (preference?: string) => {
    switch (preference) {
      case "friday":
        return <span className={styles.preferenceBadge}>🌙 Prefere Sexta</span>;
      case "saturday":
        return (
          <span className={styles.preferenceBadge}>⭐ Prefere Sábado</span>
        );
      default:
        return (
          <span className={styles.preferenceBadge}>📅 Disponível ambos</span>
        );
    }
  };

  return (
    <div>
      <Header />
      <div className={styles.container}>
        <button
          onClick={() => navigate("/EmployeeList")}
          className={styles.backButton}
        >
          ← Voltar para lista
        </button>
        <div className={styles.profileCard}>
          <div className={styles.profileHeader}>
            <div className={styles.avatarLarge}>{employee.name.charAt(0)}</div>
            <div className={styles.profileTitle}>
              <h1>{employee.name}</h1>
              <p>{employee.position}</p>
              <div className={styles.badges}>
                {getStatusBadge(employee.status)}
                {getShiftBadge(employee.shift)}
                {getPreferenceBadge(employee.preference)}
              </div>
            </div>
            {isAdmin && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className={styles.editBtn}
              >
                ✏️ Editar Perfil
              </button>
            )}
          </div>
          <div className={styles.profileContent}>
            {isEditing ? (
              <div className={styles.editForm}>
                <h2>Editar Informações</h2>
                <div className={styles.formGroup}>
                  <label>Nome Completo</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ""}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Cargo</label>
                  <input
                    type="text"
                    name="position"
                    value={formData.position || ""}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email || ""}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Telefone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone || ""}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Departamento</label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department || ""}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Data de Admissão</label>
                  <input
                    type="date"
                    name="hireDate"
                    value={formData.hireDate || ""}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Turno</label>
                  <select
                    name="shift"
                    value={formData.shift || "day"}
                    onChange={handleInputChange}
                    className={styles.select}
                  >
                    <option value="day">Diurno</option>
                    <option value="night">Noturno</option>
                    <option value="rotating">Rodízio</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status || "active"}
                    onChange={handleInputChange}
                    className={styles.select}
                  >
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                    <option value="vacation">Férias</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Preferência de Disponibilidade</label>
                  <select
                    name="preference"
                    value={formData.preference || "both"}
                    onChange={handleInputChange}
                    className={styles.select}
                  >
                    <option value="friday">🌙 Prefere Sexta-feira</option>
                    <option value="saturday">⭐ Prefere Sábado</option>
                    <option value="both">📅 Disponível ambos os dias</option>
                  </select>
                </div>
                <div className={styles.formActions}>
                  <button onClick={handleSave} className={styles.saveBtn}>
                    💾 Salvar Alterações
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className={styles.cancelBtn}
                  >
                    ❌ Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.infoGrid}>
                <div className={styles.infoSection}>
                  <h3>Informações Pessoais</h3>
                  <div className={styles.infoItem}>
                    <strong>📧 Email:</strong>
                    <span>{employee.email || "Não informado"}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <strong>📱 Telefone:</strong>
                    <span>{employee.phone || "Não informado"}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <strong>🏢 Departamento:</strong>
                    <span>{employee.department || "Não informado"}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <strong>📅 Data de Admissão:</strong>
                    <span>
                      {employee.hireDate
                        ? new Date(employee.hireDate).toLocaleDateString(
                            "pt-BR"
                          )
                        : "Não informado"}
                    </span>
                  </div>
                </div>
                <div className={styles.infoSection}>
                  <h3>Informações de Trabalho</h3>
                  <div className={styles.infoItem}>
                    <strong>🆔 ID do Funcionário:</strong>
                    <span>{employee.id}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <strong>⏰ Turno:</strong>
                    <span>
                      {employee.shift === "day"
                        ? "Diurno"
                        : employee.shift === "night"
                        ? "Noturno"
                        : "Rodízio"}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <strong>📊 Status:</strong>
                    <span>
                      {employee.status === "active"
                        ? "Ativo"
                        : employee.status === "inactive"
                        ? "Inativo"
                        : "Férias"}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <strong>⭐ Preferência:</strong>
                    <span>
                      {employee.preference === "friday"
                        ? "Prefere Sexta-feira"
                        : employee.preference === "saturday"
                        ? "Prefere Sábado"
                        : "Disponível ambos"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetails;
