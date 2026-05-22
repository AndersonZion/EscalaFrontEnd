import React, { useState, useEffect } from "react";
import { useSchedule } from "../../contexts/ScheduleContext";
import styles from "./EmployeeModal.module.css";

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee?: any;
}

// Tipos específicos para os campos
type ShiftType = "day" | "night" | "rotating";
type StatusType = "active" | "inactive" | "vacation";
type PreferenceType = "friday" | "saturday" | "both";

interface FormData {
  name: string;
  position: string;
  email: string;
  phone: string;
  department: string;
  hireDate: string;
  shift: ShiftType;
  status: StatusType;
  preference: PreferenceType;
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({
  isOpen,
  onClose,
  employee,
}) => {
  const { addEmployee, updateEmployee } = useSchedule();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    position: "",
    email: "",
    phone: "",
    department: "",
    hireDate: "",
    shift: "day",
    status: "active",
    preference: "both",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (employee) {
      setFormData({
        name: employee.name || "",
        position: employee.position || "",
        email: employee.email || "",
        phone: employee.phone || "",
        department: employee.department || "",
        hireDate: employee.hireDate?.split("T")[0] || "",
        shift: (employee.shift as ShiftType) || "day",
        status: (employee.status as StatusType) || "active",
        preference: (employee.preference as PreferenceType) || "both",
      });
    } else {
      setFormData({
        name: "",
        position: "",
        email: "",
        phone: "",
        department: "",
        hireDate: "",
        shift: "day",
        status: "active",
        preference: "both",
      });
    }
  }, [employee]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (employee) {
        await updateEmployee(employee.id, formData);
      } else {
        await addEmployee(formData);
      }
      onClose();
    } catch (error) {
      alert("Erro ao salvar funcionário");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{employee ? "✏️ Editar Funcionário" : "➕ Novo Funcionário"}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Nome *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>Cargo *</label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Telefone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Departamento</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Data de Admissão</label>
              <input
                type="date"
                name="hireDate"
                value={formData.hireDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Turno</label>
              <select
                name="shift"
                value={formData.shift}
                onChange={handleChange}
              >
                <option value="day">🌞 Diurno</option>
                <option value="night">🌙 Noturno</option>
                <option value="rotating">🔄 Rodízio</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="active">✅ Ativo</option>
                <option value="inactive">❌ Inativo</option>
                <option value="vacation">🏖️ Férias</option>
              </select>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Preferência de Disponibilidade</label>
            <select
              name="preference"
              value={formData.preference}
              onChange={handleChange}
            >
              <option value="friday">🌙 Prefere Sexta-feira</option>
              <option value="saturday">⭐ Prefere Sábado</option>
              <option value="both">📅 Ambos os dias</option>
            </select>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
            >
              Cancelar
            </button>
            <button type="submit" disabled={loading} className={styles.saveBtn}>
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeModal;
