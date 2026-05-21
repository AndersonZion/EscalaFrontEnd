import React, { createContext, useState, useEffect, ReactNode } from "react";
import { Schedule, Employee, ScheduleState } from "../types";
import {
  generateInitialSchedule,
  saveScheduleToStorage,
  loadScheduleFromStorage,
  generateScheduleForMonth,
  getWorkDaysOfMonth,
  clearGroupsForMonth,
} from "../utils/scheduleGenerator";

interface ScheduleContextType extends ScheduleState {
  addSchedule: (schedule: Schedule) => void;
  updateSchedule: (id: string, schedule: Partial<Schedule>) => void;
  deleteSchedule: (id: string) => void;
  swapEmployees: (scheduleId1: string, scheduleId2: string) => boolean;
  generateMonthlySchedule: (year: number, month: number) => void;
  getSchedulesByDate: (date: string) => Schedule[];
  getEmployeeById: (id: string) => Employee | undefined;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  addEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;
  updateEmployeeInSchedule: (scheduleId: string, employeeId: string) => void;
  getWorkDaysOfMonth: (year: number, month: number) => Date[];
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(
  undefined
);

const defaultEmployees: Employee[] = [
  {
    id: "1",
    name: "Bruno Silva",
    position: "Garçom",
    email: "bruno@exemplo.com",
    phone: "(11) 98765-4321",
    department: "Operações",
    hireDate: "2023-01-15",
    shift: "night",
    status: "active",
    incompatibleWith: [],
    preference: "friday", // Prefere sexta
  },
  {
    id: "2",
    name: "Samuel Santos",
    position: "Garçonete",
    email: "samuel@exemplo.com",
    phone: "(11) 91234-5678",
    department: "Operações",
    hireDate: "2023-03-20",
    shift: "day",
    status: "active",
    incompatibleWith: ["5"],
    preference: "saturday", // Prefere sábado
  },
  {
    id: "3",
    name: "Amadeu Oliveira",
    position: "Cozinheiro",
    email: "amadeu@exemplo.com",
    phone: "(11) 99876-5432",
    department: "Cozinha",
    hireDate: "2022-08-10",
    shift: "night",
    status: "active",
    incompatibleWith: [],
    preference: "both", // Pode ambos
  },
  {
    id: "4",
    name: "Kennedy Silva",
    position: "Auxiliar",
    email: "ana@exemplo.com",
    phone: "(11) 97654-3210",
    department: "Operações",
    hireDate: "2024-01-05",
    shift: "day",
    status: "active",
    incompatibleWith: [],
    preference: "both",
  },
  {
    id: "5",
    name: "Paulo PJ",
    position: "Gerente",
    email: "thor@exemplo.com",
    phone: "(11) 96543-2109",
    department: "Gestão",
    hireDate: "2022-01-10",
    shift: "day",
    status: "active",
    incompatibleWith: ["2"],
    preference: "friday",
  },
  {
    id: "6",
    name: "Laise Monteiro",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
  {
    id: "7",
    name: "Luiz Ricardo da Cunha",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
  {
    id: "8",
    name: "Carlos Gomes",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
  {
    id: "9",
    name: "Vinicius Henrique piga",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
  {
    id: "10",
    name: "Gabriel christian",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
  {
    id: "11",
    name: "Vinicius Henrique",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
  {
    id: "12",
    name: "Anderson Silva",
    position: "Garçonete",
    email: "fernanda@exemplo.com",
    phone: "(11) 95432-1098",
    department: "Operações",
    hireDate: "2023-06-15",
    shift: "rotating",
    status: "active",
    incompatibleWith: [],
    preference: "saturday",
  },
];

export const ScheduleProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<ScheduleState>({
    schedules: [],
    employees: defaultEmployees,
    loading: false,
    error: null,
  });

  useEffect(() => {
    const loadedSchedules = loadScheduleFromStorage();
    if (loadedSchedules && loadedSchedules.length > 0) {
      setState((prev) => ({ ...prev, schedules: loadedSchedules }));
    } else {
      const initialSchedules = generateInitialSchedule(defaultEmployees);
      setState((prev) => ({ ...prev, schedules: initialSchedules }));
      saveScheduleToStorage(initialSchedules);
    }
  }, []);

  const saveState = (newSchedules: Schedule[]) => {
    setState((prev) => ({ ...prev, schedules: newSchedules }));
    saveScheduleToStorage(newSchedules);
  };

  const addSchedule = (schedule: Schedule) => {
    const newSchedules = [...state.schedules, schedule];
    saveState(newSchedules);
  };

  const updateSchedule = (id: string, updatedFields: Partial<Schedule>) => {
    const newSchedules = state.schedules.map((schedule) =>
      schedule.id === id ? { ...schedule, ...updatedFields } : schedule
    );
    saveState(newSchedules);
  };

  const deleteSchedule = (id: string) => {
    const newSchedules = state.schedules.filter(
      (schedule) => schedule.id !== id
    );
    saveState(newSchedules);
  };

  const swapEmployees = (scheduleId1: string, scheduleId2: string): boolean => {
    const schedule1 = state.schedules.find((s) => s.id === scheduleId1);
    const schedule2 = state.schedules.find((s) => s.id === scheduleId2);

    if (!schedule1 || !schedule2) return false;

    const newSchedules = state.schedules.map((schedule) => {
      if (schedule.id === scheduleId1) {
        return { ...schedule, employeeId: schedule2.employeeId };
      }
      if (schedule.id === scheduleId2) {
        return { ...schedule, employeeId: schedule1.employeeId };
      }
      return schedule;
    });

    saveState(newSchedules);
    return true;
  };

  const generateMonthlySchedule = (year: number, month: number) => {
    // Limpar os grupos salvos para este mês para forçar nova geração com rotação
    clearGroupsForMonth(year, month);

    const newSchedules = generateScheduleForMonth(state.employees, year, month);
    saveState(newSchedules);

    // Mostrar no console a composição dos grupos
    console.log(
      `✅ Escala do mês ${month + 1}/${year} regenerada com sucesso!`
    );
  };

  const getSchedulesByDate = (date: string): Schedule[] => {
    return state.schedules.filter((schedule) => schedule.date === date);
  };

  const getEmployeeById = (id: string): Employee | undefined => {
    return state.employees.find((emp) => emp.id === id);
  };

  const updateEmployee = (id: string, updatedFields: Partial<Employee>) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((emp) =>
        emp.id === id ? { ...emp, ...updatedFields } : emp
      ),
    }));
  };

  const addEmployee = (employee: Employee) => {
    setState((prev) => ({
      ...prev,
      employees: [...prev.employees, employee],
    }));
  };

  const deleteEmployee = (id: string) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.filter((emp) => emp.id !== id),
    }));
  };

  const updateEmployeeInSchedule = (scheduleId: string, employeeId: string) => {
    const newSchedules = state.schedules.map((schedule) =>
      schedule.id === scheduleId ? { ...schedule, employeeId } : schedule
    );
    saveState(newSchedules);
  };

  const getWorkDaysOfMonthFunction = (year: number, month: number): Date[] => {
    return getWorkDaysOfMonth(year, month);
  };

  return (
    <ScheduleContext.Provider
      value={{
        ...state,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        swapEmployees,
        generateMonthlySchedule,
        getSchedulesByDate,
        getEmployeeById,
        updateEmployee,
        addEmployee,
        deleteEmployee,
        updateEmployeeInSchedule,
        getWorkDaysOfMonth: getWorkDaysOfMonthFunction,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => {
  const context = React.useContext(ScheduleContext);
  if (context === undefined) {
    throw new Error("useSchedule must be used within a ScheduleProvider");
  }
  return context;
};
