import { Schedule, Employee, ManualGroupStart } from "../types";
import {
  format,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  getDay,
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

// ============================================
// FUNÇÃO PARA CRIAR GRUPOS FIXOS (APENAS UMA VEZ)
// ============================================
const createFixedGroups = (employees: Employee[]): Employee[][] => {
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

// ============================================
// FUNÇÃO PARA CARREGAR OU CRIAR GRUPOS FIXOS
// ============================================
const getOrCreateFixedGroups = (employees: Employee[]): Employee[][] => {
  const stored = localStorage.getItem("fixedGroups");
  if (stored) {
    const groupsIds = JSON.parse(stored);
    const employeesMap = new Map(employees.map((emp) => [emp.id, emp]));
    const groups = groupsIds.map((groupIds: string[]) =>
      groupIds.map((id: string) => employeesMap.get(id)).filter(Boolean)
    );
    if (groups.length > 0 && groups[0].length === 2) {
      console.log("📋 Grupos fixos carregados do localStorage");
      return groups as Employee[][];
    }
  }

  const newGroups = createFixedGroups(employees);
  localStorage.setItem(
    "fixedGroups",
    JSON.stringify(newGroups.map((g) => g.map((e) => e?.id)))
  );
  console.log("✨ Grupos fixos criados e salvos");
  return newGroups;
};

// ============================================
// FUNÇÕES PARA MANTER CONTINUIDADE ENTRE MESES
// ============================================
const getLastGroupIndex = (year: number, month: number): number => {
  const key = `lastGroupIndex_${year}_${month}`;
  const stored = localStorage.getItem(key);
  return stored ? parseInt(stored) : -1;
};

const saveLastGroupIndex = (
  year: number,
  month: number,
  lastIndex: number
): void => {
  const key = `lastGroupIndex_${year}_${month}`;
  localStorage.setItem(key, lastIndex.toString());
  console.log(`💾 Último grupo do mês salvo: Grupo ${lastIndex + 1}`);
};

const getNextStartIndex = (
  year: number,
  month: number,
  totalGroups: number
): number => {
  // Verificar mês anterior
  let prevYear = year;
  let prevMonth = month - 1;
  if (prevMonth < 0) {
    prevMonth = 11;
    prevYear = year - 1;
  }

  const lastIndex = getLastGroupIndex(prevYear, prevMonth);
  if (lastIndex !== -1) {
    // Continuar do próximo grupo
    const nextIndex = (lastIndex + 1) % totalGroups;
    console.log(
      `🔄 Continuando sequência do mês anterior: último grupo foi ${
        lastIndex + 1
      }, próximo será ${nextIndex + 1}`
    );
    return nextIndex;
  }

  // Primeiro mês, começar do grupo 0
  console.log(`📌 Primeiro mês, começando do Grupo 1`);
  return 0;
};

// ============================================
// FUNÇÕES EXPORTADAS
// ============================================
export const getFixedGroups = (employees: Employee[]): Employee[][] => {
  return getOrCreateFixedGroups(employees);
};

export const clearFixedGroups = (): void => {
  localStorage.removeItem("fixedGroups");
  console.log("🗑️ Grupos fixos removidos");
};

export const updateFixedGroups = (groups: Employee[][]): void => {
  localStorage.setItem(
    "fixedGroups",
    JSON.stringify(groups.map((g) => g.map((e) => e?.id)))
  );
  console.log("📋 Grupos fixos atualizados");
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

export const clearGroupsForMonth = (year: number, month: number): void => {
  const key = `groups_${year}_${month}`;
  localStorage.removeItem(key);
  console.log(`🗑️ Grupos do mês ${month + 1}/${year} removidos`);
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

export const getGroupsForMonth = (
  year: number,
  month: number,
  employees: Employee[]
): Employee[][] | null => {
  const stored = localStorage.getItem(`groups_${year}_${month}`);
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

export const getWorkDaysOfMonth = (year: number, month: number): Date[] => {
  const start = startOfMonth(new Date(year, month, 1));
  const end = endOfMonth(new Date(year, month, 1));
  const days = eachDayOfInterval({ start, end });
  return days.filter((day) => isFridayBrazil(day) || isSaturdayBrazil(day));
};

// ============================================
// FUNÇÃO PRINCIPAL - COM CONTINUIDADE ENTRE MESES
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
  console.log(`📋 Configurações manuais: ${manualGroupStarts.length}`);

  // ============================================
  // CARREGAR GRUPOS FIXOS (NÃO MUDA ENTRE MESES)
  // ============================================
  let fixedGroups = getOrCreateFixedGroups(employees);
  console.log("📋 Grupos fixos:");
  fixedGroups.forEach((group, i) => {
    console.log(`  Grupo ${i + 1}: ${group[0]?.name} / ${group[1]?.name}`);
  });

  // ============================================
  // DETERMINAR GRUPO INICIAL
  // ============================================
  let startGroupIndex: number;
  let manualStartIndex = -1;
  let hasManualConfig = false;

  // Verificar se há configuração manual neste mês
  let manualConfig: ManualGroupStart | null = null;
  let manualStartDate: Date | null = null;

  for (const config of manualGroupStarts) {
    const configDate = new Date(config.startDate);
    if (configDate >= start && configDate <= end) {
      manualConfig = config;
      manualStartDate = configDate;
      break;
    }
  }

  if (manualConfig && manualStartDate) {
    hasManualConfig = true;

    // Encontrar o grupo manual nos grupos fixos
    let manualGroupIndex = fixedGroups.findIndex(
      (g) =>
        g[0]?.id === manualConfig.employee1Id &&
        g[1]?.id === manualConfig.employee2Id
    );

    if (manualGroupIndex !== -1) {
      startGroupIndex = manualGroupIndex;
      console.log(
        `🎯 Configuração manual: data ${format(
          manualStartDate,
          "dd/MM/yyyy"
        )} - Grupo ${manualGroupIndex + 1}`
      );
    } else {
      // Criar grupo manual e adicionar no início
      const emp1 = employees.find((e) => e.id === manualConfig.employee1Id);
      const emp2 = employees.find((e) => e.id === manualConfig.employee2Id);
      if (emp1 && emp2) {
        const manualGroup = [emp1, emp2];
        fixedGroups = [manualGroup, ...fixedGroups.slice(0, -1)];
        startGroupIndex = 0;
        console.log(`📌 Grupo manual adicionado como Grupo 1`);
        // Salvar grupos atualizados
        localStorage.setItem(
          "fixedGroups",
          JSON.stringify(fixedGroups.map((g) => g.map((e) => e?.id)))
        );
      } else {
        startGroupIndex = getNextStartIndex(year, month, fixedGroups.length);
      }
    }

    // Encontrar o índice da data manual nos workDays
    for (let i = 0; i < workDays.length; i++) {
      if (
        format(workDays[i], "yyyy-MM-dd") ===
        format(manualStartDate, "yyyy-MM-dd")
      ) {
        manualStartIndex = i;
        break;
      }
    }
    console.log(
      `📅 Data manual no índice ${manualStartIndex} dos dias de trabalho`
    );
  } else {
    // Sem configuração manual, usar continuidade normal
    startGroupIndex = getNextStartIndex(year, month, fixedGroups.length);
    console.log(`📌 Grupo inicial do mês: ${startGroupIndex + 1}`);
  }

  // ============================================
  // GERAR ESCALA
  // ============================================
  let groupCounter = 0;
  let assignedDays = 0;
  let lastGroupUsed = -1;

  for (let i = 0; i < workDays.length; i++) {
    const day = workDays[i];
    const dateStr = format(day, "yyyy-MM-dd");
    const dayOfWeek = format(day, "EEEE", { locale: ptBR });

    // Verificar se é dia anterior à data manual
    const isBeforeManualStart =
      manualStartDate && isBefore(day, manualStartDate);

    if (hasManualConfig && isBeforeManualStart) {
      console.log(
        `⏸️ Dia ${format(day, "dd/MM")} - anterior à data manual, sem escala`
      );
      continue;
    }

    // Calcular grupo atual
    let currentGroupIndex: number;

    if (hasManualConfig && manualStartIndex !== -1) {
      // A partir da data manual, usar offset
      const offset = groupCounter % fixedGroups.length;
      currentGroupIndex = (startGroupIndex + offset) % fixedGroups.length;
    } else {
      // Sequência normal com continuidade
      currentGroupIndex = (startGroupIndex + groupCounter) % fixedGroups.length;
    }

    const currentGroup = fixedGroups[currentGroupIndex];

    if (currentGroup && currentGroup.length >= 2) {
      schedules.push({
        id: `${dateStr}-day-${assignedDays}`,
        date: dateStr,
        employeeId: currentGroup[0].id,
        shift: "day",
        notes: `Turno Diurno - ${dayOfWeek} (Grupo ${currentGroupIndex + 1})`,
      });
      schedules.push({
        id: `${dateStr}-night-${assignedDays}`,
        date: dateStr,
        employeeId: currentGroup[1].id,
        shift: "night",
        notes: `Turno Noturno - ${dayOfWeek} (Grupo ${currentGroupIndex + 1})`,
      });
      assignedDays++;
      lastGroupUsed = currentGroupIndex;
      console.log(
        `✅ Dia ${format(day, "dd/MM")}: Grupo ${currentGroupIndex + 1} - ${
          currentGroup[0]?.name
        } / ${currentGroup[1]?.name}`
      );
    }

    groupCounter++;
  }

  // Salvar o último grupo usado para continuidade no próximo mês
  if (lastGroupUsed !== -1) {
    saveLastGroupIndex(year, month, lastGroupUsed);
  }

  // Salvar escala
  saveScheduleForMonth(year, month, schedules);
  console.log(`✅ Escala de ${format(currentDate, "MMMM/yyyy")} gerada!`);
  console.log(`📅 Dias com escala: ${assignedDays}`);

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

export const saveManualGroupStarts = (starts: ManualGroupStart[]): void => {
  localStorage.setItem("manualGroupStarts", JSON.stringify(starts));
};

export const loadManualGroupStarts = (): ManualGroupStart[] | null => {
  const stored = localStorage.getItem("manualGroupStarts");
  return stored ? JSON.parse(stored) : null;
};
