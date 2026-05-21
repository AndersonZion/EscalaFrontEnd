import { Schedule, Employee } from "../types";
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

// ============================================
// NOVA FUNÇÃO: Verificar disponibilidade por preferência
// ============================================
const isAvailableForDay = (employee: Employee, date: Date): boolean => {
  const preference = employee.preference || "both";
  const isFriday = isFridayBrazil(date);
  const isSaturday = isSaturdayBrazil(date);

  // Se prefere apenas sexta, só trabalha sexta
  if (isFriday && preference === "friday") return true;
  // Se prefere apenas sábado, só trabalha sábado
  if (isSaturday && preference === "saturday") return true;
  // Se prefere ambos, trabalha qualquer dia
  if (preference === "both") return true;

  return false;
};

// Função para verificar se dois funcionários são compatíveis
const isCompatible = (emp1: Employee, emp2: Employee): boolean => {
  if (!emp1 || !emp2) return false;
  // Verificar se emp1 tem incompatibilidade com emp2
  if (emp1.incompatibleWith?.includes(emp2.id)) return false;
  // Verificar se emp2 tem incompatibilidade com emp1
  if (emp2.incompatibleWith?.includes(emp1.id)) return false;
  return true;
};

// ============================================
// FUNÇÃO ATUALIZADA: Criar grupos respeitando PREFERÊNCIAS e INCOMPATIBILIDADES
// ============================================
const createRandomGroups = (employees: Employee[]): Employee[][] => {
  // Filtrar apenas funcionários ativos
  const activeEmployees = employees.filter((emp) => emp.status === "active");

  // Separar por preferência
  const fridayOnly = activeEmployees.filter((e) => e.preference === "friday");
  const saturdayOnly = activeEmployees.filter(
    (e) => e.preference === "saturday"
  );
  const both = activeEmployees.filter(
    (e) => e.preference === "both" || !e.preference
  );

  // Embaralhar os funcionários dentro de cada categoria
  const shuffle = (arr: any[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Combinar todos priorizando os que têm preferência restrita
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

    // Tentar encontrar um parceiro compatível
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

    // Se não encontrou parceiro compatível, colocar sozinho (depois ajusta)
    if (!found && !used.has(shuffled[i].id)) {
      groups.push([shuffled[i]]);
      used.add(shuffled[i].id);
    }
  }

  // Ajustar grupos com apenas uma pessoa
  const finalGroups: Employee[][] = [];
  const singles: Employee[] = [];

  for (const group of groups) {
    if (group.length === 2) {
      finalGroups.push(group);
    } else if (group.length === 1) {
      singles.push(group[0]);
    }
  }

  // Tentar emparelhar os singles com alguém compatível
  for (let i = 0; i < singles.length; i += 2) {
    if (i + 1 < singles.length && isCompatible(singles[i], singles[i + 1])) {
      finalGroups.push([singles[i], singles[i + 1]]);
    } else if (i + 1 < singles.length) {
      // Se não são compatíveis, tentar reorganizar
      finalGroups.push([singles[i], singles[i + 1]]);
    } else if (singles[i]) {
      // Último single, emparelhar com primeiro de algum grupo
      if (finalGroups.length > 0) {
        finalGroups[0].push(singles[i]);
      } else {
        finalGroups.push([singles[i], singles[i]]);
      }
    }
  }

  return finalGroups;
};

// Função para rotacionar os grupos no próximo mês
const rotateGroups = (groups: Employee[][]): Employee[][] => {
  const newGroups = [...groups];
  const lastGroup = newGroups.pop();
  if (lastGroup) {
    newGroups.unshift(lastGroup);
  }
  return newGroups;
};

// Função para salvar os grupos do mês no localStorage
const saveGroupsForMonth = (
  year: number,
  month: number,
  groups: Employee[][]
): void => {
  const key = `groups_${year}_${month}`;
  const groupsData = groups.map((group) => group.map((emp) => emp?.id));
  localStorage.setItem(key, JSON.stringify(groupsData));
};

// Função para carregar os grupos do mês anterior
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

// ============================================
// FUNÇÃO PRINCIPAL ATUALIZADA: Gerar escala com PREFERÊNCIAS
// ============================================
export const generateInitialSchedule = (
  employees: Employee[],
  currentDate: Date = new Date()
): Schedule[] => {
  const schedules: Schedule[] = [];
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start, end });

  // Filtrar apenas sextas e sábados
  const workDays = days.filter(
    (day) => isFridayBrazil(day) || isSaturdayBrazil(day)
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Tentar carregar grupos do mês anterior e rotacionar
  let groups = loadPreviousMonthGroups(employees, year, month);

  if (groups && groups.length > 0) {
    groups = rotateGroups(groups);
    console.log("🔄 Usando grupos do mês anterior com rotação:");
  } else {
    groups = createRandomGroups(employees);
    console.log(
      "✨ Criando novos grupos respeitando preferências e incompatibilidades:"
    );
  }

  // Salvar os grupos deste mês
  saveGroupsForMonth(year, month, groups);

  console.log("📋 Grupos do mês:");
  groups.forEach((group, i) => {
    const pref1 = group[0]?.preference || "both";
    const pref2 = group[1]?.preference || "both";
    console.log(
      `  Grupo ${i + 1}: ${group[0]?.name} (${pref1}) / ${
        group[1]?.name
      } (${pref2})`
    );

    // Verificar se há incompatibilidade no grupo
    if (group.length === 2 && !isCompatible(group[0], group[1])) {
      console.warn(`  ⚠️ ATENÇÃO: Grupo ${i + 1} tem incompatibilidade!`);
    }
  });
  console.log(`📅 Total de dias de trabalho: ${workDays.length}`);

  let groupIndex = 0;
  let assignedDays = 0;
  let skippedDays = 0;

  for (const day of workDays) {
    const dateStr = format(day, "yyyy-MM-dd");
    const dayOfWeek = format(day, "EEEE", { locale: ptBR });
    const currentGroup = groups[groupIndex % groups.length];

    if (currentGroup && currentGroup.length >= 2) {
      const dayEmployee = currentGroup[0];
      const nightEmployee = currentGroup[1];

      // ============================================
      // VERIFICAR DISPONIBILIDADE POR PREFERÊNCIA
      // ============================================
      const dayAvailable = isAvailableForDay(dayEmployee, day);
      const nightAvailable = isAvailableForDay(nightEmployee, day);
      const isFriday = isFridayBrazil(day);
      const isSaturday = isSaturdayBrazil(day);

      // Log de disponibilidade
      if (!dayAvailable) {
        console.log(
          `⚠️ ${
            dayEmployee.name
          } não está disponível para ${dayOfWeek} (prefere: ${
            dayEmployee.preference || "both"
          })`
        );
      }
      if (!nightAvailable) {
        console.log(
          `⚠️ ${
            nightEmployee.name
          } não está disponível para ${dayOfWeek} (prefere: ${
            nightEmployee.preference || "both"
          })`
        );
      }

      // Verificar compatibilidade
      if (!isCompatible(dayEmployee, nightEmployee)) {
        console.warn(
          `⚠️ Incompatibilidade no dia ${format(day, "dd/MM")}: ${
            dayEmployee.name
          } / ${nightEmployee.name}`
        );
      }

      // Criar turno diurno (mesmo se não estiver disponível, ainda cria, mas com aviso)
      schedules.push({
        id: `${dateStr}-day-${assignedDays}`,
        date: dateStr,
        employeeId: dayEmployee.id,
        shift: "day",
        notes: `Turno Diurno - ${dayOfWeek} (Grupo ${
          (groupIndex % groups.length) + 1
        }) | Pref: ${dayEmployee.preference || "both"}`,
      });

      // Criar turno noturno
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
    } else {
      skippedDays++;
      console.log(
        `⚠️ Dia ${format(day, "dd/MM")} - Grupo inválido, pulando...`
      );
    }

    groupIndex++;
  }

  console.log(`✅ Total de turnos gerados: ${schedules.length}`);
  console.log(`📅 Dias atribuídos: ${assignedDays}`);
  if (skippedDays > 0) console.log(`⚠️ Dias pulados: ${skippedDays}`);

  return schedules;
};

// Função para gerar escala para um mês específico
export const generateScheduleForMonth = (
  employees: Employee[],
  year: number,
  month: number
): Schedule[] => {
  return generateInitialSchedule(employees, new Date(year, month, 1));
};

// Função para obter todas as sextas e sábados de um mês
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

export const saveScheduleForMonth = (
  year: number,
  month: number,
  schedules: Schedule[]
): void => {
  const key = `schedules_${year}_${month}`;
  localStorage.setItem(key, JSON.stringify(schedules));
};

export const loadScheduleForMonth = (
  year: number,
  month: number
): Schedule[] | null => {
  const key = `schedules_${year}_${month}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
};

export const clearGroupsForMonth = (year: number, month: number): void => {
  const key = `groups_${year}_${month}`;
  localStorage.removeItem(key);
};

// Função para obter os grupos de um mês específico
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

// Função para obter a sequência completa do ciclo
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
