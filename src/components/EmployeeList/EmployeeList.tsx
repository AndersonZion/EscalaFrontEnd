import React from "react";
import { useSchedule } from "../../contexts/ScheduleContext";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./EmployeeList.module.css";

const EmployeeList: React.FC = () => {
  const { employees } = useSchedule();
  const { isAdmin } = useAuth();

  return (
    <div className={styles.employeeList}>
      <h3 className={styles.title}>Funcionários</h3>
      <div className={styles.list}>
        {employees.map((employee) => (
          <div key={employee.id} className={styles.employeeCard}>
            <div className={styles.avatar}>{employee.name.charAt(0)}</div>
            <div className={styles.info}>
              <div className={styles.name}>{employee.name}</div>
              <div className={styles.position}>{employee.position}</div>
            </div>
          </div>
        ))}
      </div>
      {!isAdmin && (
        <div className={styles.note}>
          Apenas administradores podem alterar a escala.
        </div>
      )}
    </div>
  );
};

export default EmployeeList;
