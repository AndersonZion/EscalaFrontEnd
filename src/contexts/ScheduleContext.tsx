import React, { createContext, useState, useEffect, ReactNode } from "react";
import { Schedule, Employee, ScheduleState, ManualGroupStart } from "../types";
import {
  generateInitialSchedule,
  saveScheduleToStorage,
  loadScheduleFromStorage,
  generateScheduleForMonth,
  getWorkDaysOfMonth,
  clearGroupsForMonth,
  saveManualGroupStarts,
  loadManualGroupStarts,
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
  // NOVAS FUNÇÕES
  addManualGroupStart: (
    groupStart: Omit<ManualGroupStart, "id" | "createdAt" | "updatedAt">
  ) => void;
  updateManualGroupStart: (
    id: string,
    groupStart: Partial<ManualGroupStart>
  ) => void;
  deleteManualGroupStart: (id: string) => void;
  getManualGroupStarts: () => ManualGroupStart[];
  getManualGroupStartByDate: (date: string) => ManualGroupStart | undefined;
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
    preference: "friday",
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
    preference: "saturday",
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
    preference: "both",
  },
  {
    id: "4",
    name: "Ana Costa",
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
    name: "Thor Lima",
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
    name: "Fernanda Rocha",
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
    manualGroupStarts: [],
    loading: false,
    error: null,
  });

  useEffect(() => {
    const loadedSchedules = loadScheduleFromStorage();
    const loadedManualStarts = loadManualGroupStarts();

    if (loadedSchedules && loadedSchedules.length > 0) {
      setState((prev) => ({ ...prev, schedules: loadedSchedules }));
    } else {
      const initialSchedules = generateInitialSchedule(
        defaultEmployees,
        undefined,
        loadedManualStarts || []
      );
      setState((prev) => ({ ...prev, schedules: initialSchedules }));
      saveScheduleToStorage(initialSchedules);
    }

    if (loadedManualStarts) {
      setState((prev) => ({ ...prev, manualGroupStarts: loadedManualStarts }));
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
    clearGroupsForMonth(year, month);
    const newSchedules = generateScheduleForMonth(
      state.employees,
      year,
      month,
      state.manualGroupStarts
    );
    saveState(newSchedules);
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

  // NOVAS FUNÇÕES - MANUAL GROUP STARTS
  const addManualGroupStart = (
    groupStart: Omit<ManualGroupStart, "id" | "createdAt" | "updatedAt">
  ) => {
    const newGroupStart: ManualGroupStart = {
      ...groupStart,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      manualGroupStarts: [...prev.manualGroupStarts, newGroupStart],
    }));

    saveManualGroupStarts([...state.manualGroupStarts, newGroupStart]);
  };

  const updateManualGroupStart = (
    id: string,
    groupStart: Partial<ManualGroupStart>
  ) => {
    const updatedStarts = state.manualGroupStarts.map((start) =>
      start.id === id
        ? { ...start, ...groupStart, updatedAt: new Date().toISOString() }
        : start
    );

    setState((prev) => ({
      ...prev,
      manualGroupStarts: updatedStarts,
    }));

    saveManualGroupStarts(updatedStarts);
  };

  const deleteManualGroupStart = (id: string) => {
    const filteredStarts = state.manualGroupStarts.filter(
      (start) => start.id !== id
    );

    setState((prev) => ({
      ...prev,
      manualGroupStarts: filteredStarts,
    }));

    saveManualGroupStarts(filteredStarts);
  };

  const getManualGroupStarts = () => {
    return state.manualGroupStarts;
  };

  const getManualGroupStartByDate = (date: string) => {
    return state.manualGroupStarts.find((start) => start.startDate === date);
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
        addManualGroupStart,
        updateManualGroupStart,
        deleteManualGroupStart,
        getManualGroupStarts,
        getManualGroupStartByDate,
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
