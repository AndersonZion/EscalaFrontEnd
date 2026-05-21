import { Schedule, Employee, ManualGroupStart } from "../types";
import {
  format,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  getDay,
  isAfter,
  isBefore,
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
  localStorage.setItem(
    `groups_${year}_${month}`,
    JSON.stringify(groups.map((g) => g.map((e) => e?.id)))
  );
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
  const stored = localStorage.getItem(`groups_${prevYear}_${prevMonth}`);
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

// ============================================
// FUNÇÃO PRINCIPAL CORRIGIDA
// ============================================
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

  console.log(`🔍 Gerando escala para ${month + 1}/${year}`);
  console.log(
    `📋 Configurações manuais encontradas: ${manualGroupStarts.length}`
  );

  // ============================================
  // IDENTIFICAR CONFIGURAÇÃO MANUAL
  // ============================================
  let manualConfig: ManualGroupStart | null = null;
  let manualStartDate: Date | null = null;
  let manualGroup: Employee[] | null = null;
  let manualStartIndex = -1;

  // Encontrar a configuração manual (deve ser a mais antiga)
  for (const config of manualGroupStarts) {
    const configDate = new Date(config.startDate);
    if (configDate >= start && configDate <= end) {
      manualConfig = config;
      manualStartDate = configDate;
      break;
    }
  }

  if (manualConfig && manualStartDate) {
    const emp1 = employees.find((e) => e.id === manualConfig.employee1Id);
    const emp2 = employees.find((e) => e.id === manualConfig.employee2Id);
    if (emp1 && emp2) {
      manualGroup = [emp1, emp2];
      console.log(
        `🎯 Configuração manual: data ${format(
          manualStartDate,
          "dd/MM/yyyy"
        )} - ${emp1.name} / ${emp2.name}`
      );
    }
  }

  // ============================================
  // CARREGAR OU CRIAR GRUPOS BASE
  // ============================================
  let baseGroups = loadPreviousMonthGroups(employees, year, month);
  if (baseGroups && baseGroups.length > 0) {
    baseGroups = rotateGroups(baseGroups);
    console.log("🔄 Grupos base carregados do mês anterior e rotacionados");
  } else {
    baseGroups = createRandomGroups(employees);
    console.log("✨ Novos grupos base criados");
  }

  console.log(
    "📋 Grupos base:",
    baseGroups.map((g, i) => `Grupo ${i + 1}: ${g[0]?.name} / ${g[1]?.name}`)
  );

  // ============================================
  // REORGANIZAR SEQUÊNCIA PARA COMEÇAR NA DATA MANUAL
  // ============================================
  let finalSequence: Employee[][] = [...baseGroups];
  let startGroupIndex = 0;

  if (manualGroup && manualStartDate) {
    // Encontrar em qual dia da sequência está a data manual
    for (let i = 0; i < workDays.length; i++) {
      const workDay = workDays[i];
      if (
        format(workDay, "yyyy-MM-dd") === format(manualStartDate, "yyyy-MM-dd")
      ) {
        manualStartIndex = i;
        break;
      }
    }

    // Encontrar o grupo manual nos grupos base
    const manualGroupIndex = baseGroups.findIndex(
      (g) => g[0]?.id === manualGroup[0]?.id && g[1]?.id === manualGroup[1]?.id
    );

    if (manualGroupIndex !== -1) {
      // Reorganizar para que o grupo manual seja o que vai aparecer na data manual
      const shift =
        (manualStartIndex - manualGroupIndex + baseGroups.length) %
        baseGroups.length;
      finalSequence = [
        ...baseGroups.slice(shift),
        ...baseGroups.slice(0, shift),
      ];
      startGroupIndex = 0;
      console.log(
        `🔄 Sequência reorganizada: Grupo manual na posição ${
          manualGroupIndex + 1
        } alinhado para a data ${format(manualStartDate, "dd/MM/yyyy")}`
      );
    } else {
      // Se o grupo manual não está nos grupos base, adicionar e ajustar
      finalSequence = [manualGroup, ...baseGroups.slice(0, -1)];
      console.log(`📌 Grupo manual adicionado à sequência`);
    }
  }

  console.log(
    "📋 Sequência final:",
    finalSequence.map((g, i) => `Pos ${i + 1}: ${g[0]?.name} / ${g[1]?.name}`)
  );

  // Salvar grupos
  saveGroupsForMonth(year, month, finalSequence);

  // ============================================
  // GERAR ESCALA - DIAS ANTERIORES FICAM VAZIOS
  // ============================================
  let assignedDays = 0;

  for (let i = 0; i < workDays.length; i++) {
    const day = workDays[i];
    const dateStr = format(day, "yyyy-MM-dd");
    const dayOfWeek = format(day, "EEEE", { locale: ptBR });

    // Verificar se é dia anterior à data manual configurada
    const isBeforeManualStart =
      manualStartDate && isBefore(day, manualStartDate);

    let currentGroup: Employee[] | undefined;

    if (isBeforeManualStart) {
      // Dias antes da data manual: NÃO gerar escala
      currentGroup = undefined;
      console.log(
        `⏸️ Dia ${format(day, "dd/MM")} - anterior à data manual, sem escala`
      );
    } else {
      // A partir da data manual: gerar escala normalmente
      const sequenceIndex =
        (i -
          (manualStartIndex !== -1 ? manualStartIndex : 0) +
          finalSequence.length) %
        finalSequence.length;
      currentGroup = finalSequence[sequenceIndex % finalSequence.length];
    }

    if (currentGroup && currentGroup.length >= 2) {
      schedules.push({
        id: `${dateStr}-day-${assignedDays}`,
        date: dateStr,
        employeeId: currentGroup[0].id,
        shift: "day",
        notes: `Turno Diurno - ${dayOfWeek} (Grupo ${
          ((i - (manualStartIndex !== -1 ? manualStartIndex : 0)) %
            finalSequence.length) +
          1
        })`,
      });
      schedules.push({
        id: `${dateStr}-night-${assignedDays}`,
        date: dateStr,
        employeeId: currentGroup[1].id,
        shift: "night",
        notes: `Turno Noturno - ${dayOfWeek} (Grupo ${
          ((i - (manualStartIndex !== -1 ? manualStartIndex : 0)) %
            finalSequence.length) +
          1
        })`,
      });
      assignedDays++;
    }
  }

  // Salvar escala
  saveScheduleForMonth(year, month, schedules);
  console.log(`✅ Escala de ${format(currentDate, "MMMM/yyyy")} gerada!`);
  console.log(`📅 Dias com escala: ${assignedDays}`);
  if (manualStartDate) {
    console.log(
      `🎯 Primeiro dia com escala: ${format(manualStartDate, "dd/MM/yyyy")}`
    );
  }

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
