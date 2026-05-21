import { Schedule, Employee, ManualGroupStart } from "../types";
import {
  format,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  getDay,
} from "date-fns";
import { ptBR } from "date-fns/locale";

// Função para verificar se é sexta-feira
const isFridayBrazil = (date: Date): boolean => {
  return getDay(date) === 5;
};

// Função para verificar se é sábado
const isSaturdayBrazil = (date: Date): boolean => {
  return getDay(date) === 6;
};

// Função para verificar disponibilidade por preferência
const isAvailableForDay = (employee: Employee, date: Date): boolean => {
  const preference = employee.preference || "both";
  const isFriday = isFridayBrazil(date);
  const isSaturday = isSaturdayBrazil(date);

  if (isFriday && preference === "friday") return true;
  if (isSaturday && preference === "saturday") return true;
  if (preference === "both") return true;

  return false;
};

// Função para verificar se dois funcionários são compatíveis
const isCompatible = (emp1: Employee, emp2: Employee): boolean => {
  if (!emp1 || !emp2) return false;
  if (emp1.incompatibleWith?.includes(emp2.id)) return false;
  if (emp2.incompatibleWith?.includes(emp1.id)) return false;
  return true;
};

// Função para criar grupos aleatórios
const createRandomGroups = (employees: Employee[]): Employee[][] => {
  const activeEmployees = employees.filter((emp) => emp.status === "active");
  const fridayOnly = activeEmployees.filter((e) => e.preference === "friday");
  const saturdayOnly = activeEmployees.filter(
    (e) => e.preference === "saturday"
  );
  const both = activeEmployees.filter(
    (e) => e.preference === "both" || !e.preference
  );

  const shuffle = (arr: any[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const shuffled = [
    ...shuffle(fridayOnly),
    ...shuffle(saturdayOnly),
    ...shuffle(both),
  ];
  const groups: Employee[][] = [];
  const used = new Set<string>();

  for (let i = 0; i < shuffled.length; i++) {
    if (used.has(shuffled[i].id)) continue;
    let found = false;
    for (let j = i + 1; j < shuffled.length; j++) {
      if (used.has(shuffled[j].id)) continue;
      if (isCompatible(shuffled[i], shuffled[j])) {
        groups.push([shuffled[i], shuffled[j]]);
        used.add(shuffled[i].id);
        used.add(shuffled[j].id);
        found = true;
        break;
      }
    }
    if (!found && !used.has(shuffled[i].id)) {
      groups.push([shuffled[i]]);
      used.add(shuffled[i].id);
    }
  }

  const finalGroups: Employee[][] = [];
  const singles: Employee[] = [];

  for (const group of groups) {
    if (group.length === 2) {
      finalGroups.push(group);
    } else if (group.length === 1) {
      singles.push(group[0]);
    }
  }

  for (let i = 0; i < singles.length; i += 2) {
    if (i + 1 < singles.length && isCompatible(singles[i], singles[i + 1])) {
      finalGroups.push([singles[i], singles[i + 1]]);
    } else if (i + 1 < singles.length) {
      finalGroups.push([singles[i], singles[i + 1]]);
    } else if (singles[i]) {
      if (finalGroups.length > 0) {
        finalGroups[0].push(singles[i]);
      } else {
        finalGroups.push([singles[i], singles[i]]);
      }
    }
  }

  return finalGroups;
};

// Função para rotacionar os grupos
const rotateGroups = (groups: Employee[][]): Employee[][] => {
  const newGroups = [...groups];
  const lastGroup = newGroups.pop();
  if (lastGroup) {
    newGroups.unshift(lastGroup);
  }
  return newGroups;
};

// Salvar grupos do mês
const saveGroupsForMonth = (
  year: number,
  month: number,
  groups: Employee[][]
): void => {
  const key = `groups_${year}_${month}`;
  const groupsData = groups.map((group) => group.map((emp) => emp?.id));
  localStorage.setItem(key, JSON.stringify(groupsData));
};

// Carregar grupos do mês anterior
const loadPreviousMonthGroups = (
  employees: Employee[],
  year: number,
  month: number
): Employee[][] | null => {
  let prevYear = year;
  let prevMonth = month - 1;
  if (prevMonth < 0) {
    prevMonth = 11;
    prevYear = year - 1;
  }
  const key = `groups_${prevYear}_${prevMonth}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    const groupsIds = JSON.parse(stored);
    const employeesMap = new Map(employees.map((emp) => [emp.id, emp]));
    const groups = groupsIds.map((groupIds: string[]) =>
      groupIds.map((id: string) => employeesMap.get(id)).filter(Boolean)
    );
    return groups as Employee[][];
  }
  return null;
};

// Função para gerar escala respeitando configurações manuais
export const generateInitialSchedule = (
  employees: Employee[],
  currentDate: Date = new Date(),
  manualGroupStarts: ManualGroupStart[] = []
): Schedule[] => {
  const schedules: Schedule[] = [];
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start, end });
  const workDays = days.filter(
    (day) => isFridayBrazil(day) || isSaturdayBrazil(day)
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Criar mapa de configurações manuais por data
  const manualStartMap = new Map<string, ManualGroupStart>();
  manualGroupStarts.forEach((start) => {
    manualStartMap.set(start.startDate, start);
  });

  // Carregar ou criar grupos
  let groups = loadPreviousMonthGroups(employees, year, month);
  if (groups && groups.length > 0) {
    groups = rotateGroups(groups);
    console.log("🔄 Usando grupos do mês anterior com rotação");
  } else {
    groups = createRandomGroups(employees);
    console.log(
      "✨ Criando novos grupos respeitando preferências e incompatibilidades"
    );
  }

  saveGroupsForMonth(year, month, groups);

  console.log(
    "📋 Grupos do mês:",
    groups.map((g, i) => `Grupo ${i + 1}: ${g[0]?.name} / ${g[1]?.name}`)
  );

  // Encontrar o índice do grupo para começar baseado nas configurações manuais
  let startGroupIndex = 0;

  // Verificar se há uma configuração manual para o primeiro dia de trabalho
  for (let i = 0; i < workDays.length; i++) {
    const day = workDays[i];
    const dateStr = format(day, "yyyy-MM-dd");
    const manualStart = manualStartMap.get(dateStr);

    if (manualStart) {
      // Encontrar o grupo que contém os funcionários especificados
      const foundGroupIndex = groups.findIndex(
        (g) =>
          g[0]?.id === manualStart.employee1Id &&
          g[1]?.id === manualStart.employee2Id
      );

      if (foundGroupIndex !== -1) {
        startGroupIndex = foundGroupIndex;
        const emp1 = employees.find((e) => e.id === manualStart.employee1Id);
        const emp2 = employees.find((e) => e.id === manualStart.employee2Id);
        console.log(
          `🎯 Configuração manual encontrada para ${dateStr}: Grupo ${
            foundGroupIndex + 1
          } (${emp1?.name} / ${emp2?.name})`
        );
        break;
      }
    }
  }

  let groupIndex = startGroupIndex;
  let assignedDays = 0;

  for (let i = 0; i < workDays.length; i++) {
    const day = workDays[i];
    const dateStr = format(day, "yyyy-MM-dd");
    const dayOfWeek = format(day, "EEEE", { locale: ptBR });

    // Verificar se há configuração manual para esta data específica
    const manualStart = manualStartMap.get(dateStr);
    let currentGroup: Employee[] | undefined;

    if (manualStart) {
      // Usar o grupo manual especificado
      currentGroup = groups.find(
        (g) =>
          g[0]?.id === manualStart.employee1Id &&
          g[1]?.id === manualStart.employee2Id
      );

      if (currentGroup) {
        console.log(
          `📌 Usando configuração manual para ${dateStr}: ${currentGroup[0]?.name} / ${currentGroup[1]?.name}`
        );
      } else {
        currentGroup = groups[groupIndex % groups.length];
      }
    } else {
      currentGroup = groups[groupIndex % groups.length];
    }

    if (currentGroup && currentGroup.length >= 2) {
      const dayEmployee = currentGroup[0];
      const nightEmployee = currentGroup[1];

      schedules.push({
        id: `${dateStr}-day-${assignedDays}`,
        date: dateStr,
        employeeId: dayEmployee.id,
        shift: "day",
        notes: `Turno Diurno - ${dayOfWeek} (Grupo ${
          (groupIndex % groups.length) + 1
        }) | Pref: ${dayEmployee.preference || "both"}`,
      });

      schedules.push({
        id: `${dateStr}-night-${assignedDays}`,
        date: dateStr,
        employeeId: nightEmployee.id,
        shift: "night",
        notes: `Turno Noturno - ${dayOfWeek} (Grupo ${
          (groupIndex % groups.length) + 1
        }) | Pref: ${nightEmployee.preference || "both"}`,
      });

      assignedDays++;
    }

    groupIndex++;
  }

  console.log(`✅ Total de turnos gerados: ${schedules.length}`);
  return schedules;
};

export const generateScheduleForMonth = (
  employees: Employee[],
  year: number,
  month: number,
  manualGroupStarts: ManualGroupStart[] = []
): Schedule[] => {
  return generateInitialSchedule(
    employees,
    new Date(year, month, 1),
    manualGroupStarts
  );
};

export const getWorkDaysOfMonth = (year: number, month: number): Date[] => {
  const start = startOfMonth(new Date(year, month, 1));
  const end = endOfMonth(new Date(year, month, 1));
  const days = eachDayOfInterval({ start, end });
  return days.filter((day) => isFridayBrazil(day) || isSaturdayBrazil(day));
};

export const saveScheduleToStorage = (schedules: Schedule[]): void => {
  localStorage.setItem("schedules", JSON.stringify(schedules));
};

export const loadScheduleFromStorage = (): Schedule[] | null => {
  const stored = localStorage.getItem("schedules");
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
};

export const saveManualGroupStarts = (starts: ManualGroupStart[]): void => {
  localStorage.setItem("manualGroupStarts", JSON.stringify(starts));
};

export const loadManualGroupStarts = (): ManualGroupStart[] | null => {
  const stored = localStorage.getItem("manualGroupStarts");
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
};

export const clearGroupsForMonth = (year: number, month: number): void => {
  const key = `groups_${year}_${month}`;
  localStorage.removeItem(key);
};

export const getGroupsForMonth = (
  year: number,
  month: number,
  employees: Employee[]
): Employee[][] | null => {
  const key = `groups_${year}_${month}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    const groupsIds = JSON.parse(stored);
    const employeesMap = new Map(employees.map((emp) => [emp.id, emp]));
    const groups = groupsIds.map((groupIds: string[]) =>
      groupIds.map((id: string) => employeesMap.get(id)).filter(Boolean)
    );
    return groups as Employee[][];
  }
  return null;
};

export const getGroupSequence = (
  groups: Employee[][],
  workDaysCount: number
): Array<{ groupIndex: number; dayGroup: Employee; nightGroup: Employee }> => {
  const sequence = [];
  for (let i = 0; i < workDaysCount; i++) {
    const group = groups[i % groups.length];
    if (group && group.length >= 2) {
      sequence.push({
        groupIndex: i % groups.length,
        dayGroup: group[0],
        nightGroup: group[1],
      });
    }
  }
  return sequence;
};
