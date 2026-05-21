import React, { createContext, useState, useEffect, ReactNode } from "react";
import { Schedule, Employee, ScheduleState, ManualGroupStart } from "../types";
import {
  generateScheduleForMonth,
  saveScheduleForMonth,
  loadScheduleForMonth,
  getWorkDaysOfMonth,
  clearGroupsForMonth,
  saveManualGroupStarts,
  loadManualGroupStarts,
  getFixedGroups,
  clearFixedGroups,
} from "../utils/scheduleGenerator";

interface ScheduleContextType extends ScheduleState {
  addSchedule: (schedule: Schedule) => void;
  updateSchedule: (id: string, schedule: Partial<Schedule>) => void;
  deleteSchedule: (id: string) => void;
  swapEmployees: (scheduleId1: string, scheduleId2: string) => boolean;
  generateAndSaveSchedule: (year: number, month: number) => Promise<Schedule[]>;
  getSchedulesByDate: (date: string) => Schedule[];
  getEmployeeById: (id: string) => Employee | undefined;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  addEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;
  updateEmployeeInSchedule: (scheduleId: string, employeeId: string) => void;
  getWorkDaysOfMonth: (year: number, month: number) => Date[];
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
  loadScheduleForYearMonth: (year: number, month: number) => Schedule[];
  hasSavedSchedule: (year: number, month: number) => boolean;
  currentYear: number;
  currentMonth: number;
  setCurrentYearMonth: (year: number, month: number) => void;
  saveCurrentSchedule: () => void;
  getFixedGroups: () => Employee[][];
  updateFixedGroups: (groups: Employee[][]) => void;
  resetFixedGroups: () => void;
  clearFixedGroups: () => void;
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
    incompatibleWith: [],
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
    name: "Anderson Rocha",
    position: "Auxiliar",
    email: "anderson@exemplo.com",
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
    incompatibleWith: [],
    preference: "friday",
  },
  {
    id: "6",
    name: "Laise Costa",
    position: "Garçonete",
    email: "laise@exemplo.com",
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
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());

  useEffect(() => {
    const loadedManualStarts = loadManualGroupStarts();
    if (loadedManualStarts) {
      setState((prev) => ({ ...prev, manualGroupStarts: loadedManualStarts }));
    }

    // Inicializar grupos fixos (cria se não existir)
    getFixedGroups(defaultEmployees);

    // NÃO CARREGA NENHUMA ESCALA AUTOMATICAMENTE
    setState((prev) => ({ ...prev, schedules: [] }));
  }, []);

  const saveCurrentSchedule = () => {
    if (state.schedules.length > 0) {
      saveScheduleForMonth(currentYear, currentMonth, state.schedules);
      console.log(`✅ Escala de ${currentMonth + 1}/${currentYear} salva!`);
    }
  };

  const generateAndSaveSchedule = async (
    year: number,
    month: number
  ): Promise<Schedule[]> => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      clearGroupsForMonth(year, month);

      const newSchedules = generateScheduleForMonth(
        state.employees,
        year,
        month,
        state.manualGroupStarts
      );

      saveScheduleForMonth(year, month, newSchedules);

      if (year === currentYear && month === currentMonth) {
        setState((prev) => ({ ...prev, schedules: newSchedules }));
      }

      console.log(
        `✅ Escala de ${month + 1}/${year} gerada com configurações manuais!`
      );
      return newSchedules;
    } catch (error) {
      console.error("Erro ao gerar escala:", error);
      setState((prev) => ({ ...prev, error: "Erro ao gerar escala" }));
      return [];
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  };

  const loadScheduleForYearMonth = (
    year: number,
    month: number
  ): Schedule[] => {
    const loadedSchedules = loadScheduleForMonth(year, month);
    if (loadedSchedules && loadedSchedules.length > 0) {
      setState((prev) => ({ ...prev, schedules: loadedSchedules }));
      setCurrentYear(year);
      setCurrentMonth(month);
      return loadedSchedules;
    } else {
      setState((prev) => ({ ...prev, schedules: [] }));
      setCurrentYear(year);
      setCurrentMonth(month);
      return [];
    }
  };

  const hasSavedSchedule = (year: number, month: number): boolean => {
    const schedules = loadScheduleForMonth(year, month);
    return schedules !== null && schedules.length > 0;
  };

  const setCurrentYearMonth = (year: number, month: number) => {
    setCurrentYear(year);
    setCurrentMonth(month);
  };

  const addSchedule = (schedule: Schedule) => {
    const newSchedules = [...state.schedules, schedule];
    setState((prev) => ({ ...prev, schedules: newSchedules }));
  };

  const updateSchedule = (id: string, updatedFields: Partial<Schedule>) => {
    const newSchedules = state.schedules.map((schedule) =>
      schedule.id === id ? { ...schedule, ...updatedFields } : schedule
    );
    setState((prev) => ({ ...prev, schedules: newSchedules }));
  };

  const deleteSchedule = (id: string) => {
    const newSchedules = state.schedules.filter(
      (schedule) => schedule.id !== id
    );
    setState((prev) => ({ ...prev, schedules: newSchedules }));
  };

  const swapEmployees = (scheduleId1: string, scheduleId2: string): boolean => {
    const schedule1 = state.schedules.find((s) => s.id === scheduleId1);
    const schedule2 = state.schedules.find((s) => s.id === scheduleId2);
    if (!schedule1 || !schedule2) return false;
    const newSchedules = state.schedules.map((schedule) => {
      if (schedule.id === scheduleId1)
        return { ...schedule, employeeId: schedule2.employeeId };
      if (schedule.id === scheduleId2)
        return { ...schedule, employeeId: schedule1.employeeId };
      return schedule;
    });
    setState((prev) => ({ ...prev, schedules: newSchedules }));
    return true;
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
    setState((prev) => ({ ...prev, employees: [...prev.employees, employee] }));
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
    setState((prev) => ({ ...prev, schedules: newSchedules }));
  };

  const getWorkDaysOfMonthFunction = (year: number, month: number): Date[] => {
    return getWorkDaysOfMonth(year, month);
  };

  const addManualGroupStart = (
    groupStart: Omit<ManualGroupStart, "id" | "createdAt" | "updatedAt">
  ) => {
    const newGroupStart: ManualGroupStart = {
      ...groupStart,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedStarts = [...state.manualGroupStarts, newGroupStart];
    setState((prev) => ({ ...prev, manualGroupStarts: updatedStarts }));
    saveManualGroupStarts(updatedStarts);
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
    setState((prev) => ({ ...prev, manualGroupStarts: updatedStarts }));
    saveManualGroupStarts(updatedStarts);
  };

  const deleteManualGroupStart = (id: string) => {
    const filteredStarts = state.manualGroupStarts.filter(
      (start) => start.id !== id
    );
    setState((prev) => ({ ...prev, manualGroupStarts: filteredStarts }));
    saveManualGroupStarts(filteredStarts);
  };

  const getManualGroupStarts = () => state.manualGroupStarts;
  const getManualGroupStartByDate = (date: string) =>
    state.manualGroupStarts.find((start) => start.startDate === date);

  // ============================================
  // FUNÇÕES PARA GERENCIAR GRUPOS FIXOS
  // ============================================

  const getFixedGroupsFromStorage = (): Employee[][] => {
    return getFixedGroups(state.employees);
  };

  const updateFixedGroups = (groups: Employee[][]): void => {
    // Converter grupos para o formato de storage (apenas IDs)
    const groupsData = groups.map((group) => group.map((emp) => emp.id));
    localStorage.setItem("fixedGroups", JSON.stringify(groupsData));
    console.log("✅ Grupos fixos atualizados permanentemente");

    // Recarregar a escala atual se existir
    const currentSchedules = loadScheduleForMonth(currentYear, currentMonth);
    if (currentSchedules && currentSchedules.length > 0) {
      generateAndSaveSchedule(currentYear, currentMonth);
    }
  };

  const resetFixedGroups = () => {
    clearFixedGroups();
    // Recriar grupos fixos
    getFixedGroups(state.employees);
    console.log("🔄 Grupos fixos resetados e recriados");

    // Recarregar escala atual se existir
    const currentSchedules = loadScheduleForMonth(currentYear, currentMonth);
    if (currentSchedules && currentSchedules.length > 0) {
      generateAndSaveSchedule(currentYear, currentMonth);
    }
  };

  const clearFixedGroupsFromStorage = () => {
    clearFixedGroups();
    console.log("🗑️ Grupos fixos removidos");
  };

  return (
    <ScheduleContext.Provider
      value={{
        ...state,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        swapEmployees,
        generateAndSaveSchedule,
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
        loadScheduleForYearMonth,
        hasSavedSchedule,
        currentYear,
        currentMonth,
        setCurrentYearMonth,
        saveCurrentSchedule,
        getFixedGroups: getFixedGroupsFromStorage,
        updateFixedGroups,
        resetFixedGroups,
        clearFixedGroups: clearFixedGroupsFromStorage,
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
