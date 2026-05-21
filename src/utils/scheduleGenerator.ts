import { Schedule, Employee, ManualGroupStart } from "../types";
import {
  format,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  getDay,
} from "date-fns";
import { ptBR } from "date-fns/locale";

const isFridayBrazil = (date: Date): boolean => getDay(date) === 5;
const isSaturdayBrazil = (date: Date): boolean => getDay(date) === 6;

const isCompatible = (emp1: Employee, emp2: Employee): boolean => {
  if (!emp1 || !emp2) return false;
  const emp1Incompatible = emp1.incompatibleWith || [];
  const emp2Incompatible = emp2.incompatibleWith || [];
  if (emp1Incompatible.includes(emp2.id)) return false;
  if (emp2Incompatible.includes(emp1.id)) return false;
  return true;
};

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

const rotateGroups = (groups: Employee[][]): Employee[][] => {
  const newGroups = [...groups];
  const lastGroup = newGroups.pop();
  if (lastGroup) newGroups.unshift(lastGroup);
  return newGroups;
};

const saveGroupsForMonth = (
  year: number,
  month: number,
  groups: Employee[][]
): void => {
  const key = `groups_${year}_${month}`;
  const groupsData = groups.map((group) => group.map((emp) => emp?.id));
  localStorage.setItem(key, JSON.stringify(groupsData));
};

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
    return groupsIds.map((groupIds: string[]) =>
      groupIds.map((id: string) => employeesMap.get(id)).filter(Boolean)
    );
  }
  return null;
};

export const saveScheduleForMonth = (
  year: number,
  month: number,
  schedules: Schedule[]
): void => {
  localStorage.setItem(`schedules_${year}_${month}`, JSON.stringify(schedules));
};

export const loadScheduleForMonth = (
  year: number,
  month: number
): Schedule[] | null => {
  const stored = localStorage.getItem(`schedules_${year}_${month}`);
  return stored ? JSON.parse(stored) : null;
};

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

  const manualStartMap = new Map<string, ManualGroupStart>();
  manualGroupStarts.forEach((start) =>
    manualStartMap.set(start.startDate, start)
  );

  let groups = loadPreviousMonthGroups(employees, year, month);
  if (groups && groups.length > 0) {
    groups = rotateGroups(groups);
    console.log("🔄 Usando grupos do mês anterior com rotação");
  } else {
    groups = createRandomGroups(employees);
    console.log("✨ Criando novos grupos");
  }

  saveGroupsForMonth(year, month, groups);
  console.log(
    "📋 Grupos do mês:",
    groups.map((g, i) => `Grupo ${i + 1}: ${g[0]?.name} / ${g[1]?.name}`)
  );

  let startGroupIndex = 0;
  for (let i = 0; i < workDays.length; i++) {
    const dateStr = format(workDays[i], "yyyy-MM-dd");
    const manualStart = manualStartMap.get(dateStr);
    if (manualStart) {
      const foundGroupIndex = groups.findIndex(
        (g) =>
          g[0]?.id === manualStart.employee1Id &&
          g[1]?.id === manualStart.employee2Id
      );
      if (foundGroupIndex !== -1) {
        startGroupIndex = foundGroupIndex;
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
    const manualStart = manualStartMap.get(dateStr);
    let currentGroup: Employee[] | undefined;

    if (manualStart) {
      currentGroup = groups.find(
        (g) =>
          g[0]?.id === manualStart.employee1Id &&
          g[1]?.id === manualStart.employee2Id
      );
      if (!currentGroup) currentGroup = groups[groupIndex % groups.length];
    } else {
      currentGroup = groups[groupIndex % groups.length];
    }

    if (currentGroup && currentGroup.length >= 2) {
      schedules.push({
        id: `${dateStr}-day-${assignedDays}`,
        date: dateStr,
        employeeId: currentGroup[0].id,
        shift: "day",
        notes: `Turno Diurno - ${dayOfWeek} (Grupo ${
          (groupIndex % groups.length) + 1
        })`,
      });
      schedules.push({
        id: `${dateStr}-night-${assignedDays}`,
        date: dateStr,
        employeeId: currentGroup[1].id,
        shift: "night",
        notes: `Turno Noturno - ${dayOfWeek} (Grupo ${
          (groupIndex % groups.length) + 1
        })`,
      });
      assignedDays++;
    }
    groupIndex++;
  }

  saveScheduleForMonth(year, month, schedules);
  console.log(`✅ Escala de ${format(currentDate, "MMMM/yyyy")} salva!`);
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

export const saveManualGroupStarts = (starts: ManualGroupStart[]): void => {
  localStorage.setItem("manualGroupStarts", JSON.stringify(starts));
};

export const loadManualGroupStarts = (): ManualGroupStart[] | null => {
  const stored = localStorage.getItem("manualGroupStarts");
  return stored ? JSON.parse(stored) : null;
};

export const clearGroupsForMonth = (year: number, month: number): void => {
  localStorage.removeItem(`groups_${year}_${month}`);
};

export const getGroupsForMonth = (
  year: number,
  month: number,
  employees: Employee[]
): Employee[][] | null => {
  const stored = localStorage.getItem(`groups_${year}_${month}`);
  if (stored) {
    const groupsIds = JSON.parse(stored);
    const employeesMap = new Map(employees.map((emp) => [emp.id, emp]));
    return groupsIds.map((groupIds: string[]) =>
      groupIds.map((id: string) => employeesMap.get(id)).filter(Boolean)
    );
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
