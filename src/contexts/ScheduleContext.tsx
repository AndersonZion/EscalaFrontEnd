import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from "react";
import api from "../services/api";
import { Employee, Schedule } from "../types";

interface ScheduleContextType {
  employees: Employee[];
  schedules: Schedule[]; // ← ADICIONE ESTA LINHA
  loading: boolean;
  error: string | null;
  loadEmployees: (status?: string) => Promise<void>;
  addEmployee: (employee: Omit<Employee, "id">) => Promise<void>;
  updateEmployee: (id: string, data: Partial<Employee>) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  loadIncompatibilities: () => Promise<any[]>;
  addIncompatibility: (
    employeeId: string,
    incompatibleWith: string
  ) => Promise<void>;
  deleteIncompatibility: (emp1: string, emp2: string) => Promise<void>;
  loadFixedGroups: () => Promise<any[]>;
  generateFixedGroups: () => Promise<any[]>;
  saveFixedGroups: (groups: any[]) => Promise<void>;
  getAvailableEmployeesForSwap: (
    groups: any[],
    currentGroupIndex: number,
    currentPosition: "first" | "second"
  ) => Employee[];
  // Funções da tela de escala
  getSchedulesByDate: (date: string) => Schedule[];
  getEmployeeById: (id: string) => Employee | undefined;
  generateSchedule: (year: number, month: number) => Promise<any>;
  loadSchedule: (year: number, month: number) => Promise<Schedule[]>;
  updateSchedule: (
    id: string,
    employeeId: string,
    notes?: string
  ) => Promise<any>;
  // Funções
  loadManualStarts: () => Promise<any[]>;
  addManualStart: (
    employee1Id: string,
    employee2Id: string,
    startDate: string,
    dayType: string
  ) => Promise<void>;
  deleteManualStart: (id: string) => Promise<void>;
  deleteScheduleByMonth: (year: number, month: number) => Promise<void>;
  replaceEmployee: (
    oldEmployeeId: string,
    newEmployeeId: string
  ) => Promise<void>;
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(
  undefined
);

export const ScheduleProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // LOAD EMPLOYEES
  const loadEmployees = async (status?: string) => {
    setLoading(true);
    try {
      const params = status && status !== "all" ? `?status=${status}` : "";
      const response = await api.get(`/employees${params}`);
      setEmployees(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao carregar funcionários");
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    } finally {
      setLoading(false);
    }
  };

  // ADD EMPLOYEE
  const addEmployee = async (employee: Omit<Employee, "id">) => {
    setLoading(true);
    try {
      await api.post("/employees", employee);
      await loadEmployees();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao adicionar funcionário");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // UPDATE EMPLOYEE
  const updateEmployee = async (id: string, data: Partial<Employee>) => {
    setLoading(true);
    try {
      await api.put(`/employees/${id}`, data);
      await loadEmployees();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao atualizar funcionário");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // DELETE EMPLOYEE
  const deleteEmployee = async (id: string) => {
    setLoading(true);
    try {
      await api.delete(`/employees/${id}`);
      await loadEmployees();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao remover funcionário");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // LOAD INCOMPATIBILITIES
  const loadIncompatibilities = async () => {
    try {
      const response = await api.get("/incompatibilities");
      return response.data;
    } catch (err: any) {
      console.error("Erro ao carregar incompatibilidades:", err);
      throw err;
    }
  };

  // ADD INCOMPATIBILITY
  const addIncompatibility = async (
    employeeId: string,
    incompatibleWith: string
  ) => {
    try {
      await api.post("/incompatibilities", {
        employee_id: employeeId,
        incompatible_with: incompatibleWith,
      });
    } catch (err: any) {
      console.error("Erro ao adicionar incompatibilidade:", err);
      throw err;
    }
  };

  // DELETE INCOMPATIBILITY
  const deleteIncompatibility = async (emp1: string, emp2: string) => {
    try {
      await api.delete(`/incompatibilities/${emp1}/${emp2}`);
    } catch (err: any) {
      console.error("Erro ao remover incompatibilidade:", err);
      throw err;
    }
  };

  // LOAD FIXED GROUPS
  const loadFixedGroups = async () => {
    try {
      console.log("📡 Carregando grupos fixos da API...");
      const response = await api.get("/fixed-groups");
      console.log("✅ Grupos carregados da API:", response.data);
      localStorage.setItem("fixedGroups", JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      console.error("❌ Erro ao carregar grupos da API:", error);
      const saved = localStorage.getItem("fixedGroups");
      if (saved) {
        console.log("📦 Usando cache do localStorage");
        return JSON.parse(saved);
      }
      return [];
    }
  };

  // GENERATE FIXED GROUPS
  const generateFixedGroups = async () => {
    setLoading(true);
    try {
      console.log("📡 Gerando grupos aleatórios via API...");
      const response = await api.post("/fixed-groups/generate");
      console.log("✅ Grupos gerados pela API:", response.data);
      const groups = response.data.groups;
      localStorage.setItem("fixedGroups", JSON.stringify(groups));
      return groups;
    } catch (error) {
      console.error("❌ Erro ao gerar grupos via API:", error);

      // Fallback: gerar localmente
      const activeEmployees = employees.filter((e) => e.status === "active");
      const shuffled = [...activeEmployees];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      const groups: any[] = [];
      const usedIds = new Set();

      for (let i = 0; i < shuffled.length - 1; i += 2) {
        if (usedIds.has(shuffled[i].id)) {
          i--;
          continue;
        }
        const partner = shuffled[i + 1];
        groups.push([shuffled[i], partner]);
        usedIds.add(shuffled[i].id);
        usedIds.add(partner.id);
      }

      localStorage.setItem("fixedGroups", JSON.stringify(groups));
      return groups;
    } finally {
      setLoading(false);
    }
  };

  // SAVE FIXED GROUPS
  const saveFixedGroups = async (groupsToSave: any[]) => {
    console.log("💾 Salvando grupos no banco via API...");

    try {
      for (let i = 0; i < groupsToSave.length; i++) {
        const group = groupsToSave[i];
        if (group && group[0] && group[0].id && group[1] && group[1].id) {
          console.log(`📡 Salvando grupo ${i} na API:`, group);
          await api.put(`/fixed-groups/${i}`, {
            employee1_id: group[0].id,
            employee2_id: group[1].id,
          });
          console.log(`✅ Grupo ${i} salvo na API`);
        }
      }
      localStorage.setItem("fixedGroups", JSON.stringify(groupsToSave));
      console.log("✅ Grupos salvos no localStorage (backup)");
    } catch (error) {
      console.error("❌ Erro ao salvar grupos na API:", error);
      localStorage.setItem("fixedGroups", JSON.stringify(groupsToSave));
      console.log("📦 Salvando apenas no localStorage (fallback)");
    }
  };

  // GET AVAILABLE EMPLOYEES FOR SWAP
  const getAvailableEmployeesForSwap = (
    groups: any[],
    currentGroupIndex: number,
    currentPosition: "first" | "second"
  ) => {
    const usedIds = new Set<string>();

    groups.forEach((group, idx) => {
      if (idx === currentGroupIndex) return;
      if (group[0]?.id) usedIds.add(String(group[0].id));
      if (group[1]?.id) usedIds.add(String(group[1].id));
    });

    const currentGroup = groups[currentGroupIndex];
    const currentEmployeeId =
      currentPosition === "first"
        ? currentGroup?.[0]?.id
        : currentGroup?.[1]?.id;

    return employees.filter((emp) => {
      if (emp.status !== "active") return false;
      if (usedIds.has(String(emp.id))) return false;
      if (String(emp.id) === String(currentEmployeeId)) return false;
      return true;
    });
  };

  // ============================================
  // FUNÇÕES DA TELA DE ESCALA
  // ============================================

  // Buscar escalas por data - CORRIGIDO
  const getSchedulesByDate = (date: string): Schedule[] => {
    const searchDate = date.split("T")[0]; // Garantir formato YYYY-MM-DD
    console.log(`🔍 Buscando escalas para data: ${searchDate}`);
    console.log(`📋 Total de schedules: ${schedules.length}`);

    const filtered = schedules.filter((s) => {
      const scheduleDate = s.date.split("T")[0];
      return scheduleDate === searchDate;
    });

    console.log(`✅ Encontrados: ${filtered.length}`);
    return filtered;
  };

  // Buscar funcionário por ID
  const getEmployeeById = (id: string): Employee | undefined => {
    return employees.find((emp) => emp.id === id);
  };

  // Gerar escala para o mês
  const generateSchedule = async (year: number, month: number) => {
    setLoading(true);
    try {
      console.log(`📡 Gerando escala para ${month}/${year}...`);
      const response = await api.post(
        `/generate-schedule/generate/${year}/${month}`
      );
      console.log("✅ Escala gerada:", response.data);

      // Recarregar a escala após gerar
      await loadSchedule(year, month);

      return response.data;
    } catch (err: any) {
      console.error("❌ Erro ao gerar escala:", err);
      setError(err.response?.data?.error || "Erro ao gerar escala");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Carregar escala do mês
  const loadSchedule = async (
    year: number,
    month: number
  ): Promise<Schedule[]> => {
    setLoading(true);
    try {
      console.log(`📡 Carregando escala para ${month}/${year}...`);
      const response = await api.get(`/generate-schedule/${year}/${month}`);

      const formattedSchedules: Schedule[] = response.data.map((item: any) => ({
        id: String(item.id),
        date: item.date.split("T")[0], // ← CORREÇÃO: pegar apenas YYYY-MM-DD
        employeeId: String(item.employee_id),
        shift: item.shift,
        notes: item.notes || "",
        employee_name: item.employee_name,
        position: item.position,
      }));

      console.log("✅ Primeiro schedule formatado:", formattedSchedules[0]);
      console.log("✅ Data formatada:", formattedSchedules[0]?.date);

      setSchedules(formattedSchedules);

      const storageKey = `schedules_${year}_${month}`;
      localStorage.setItem(storageKey, JSON.stringify(formattedSchedules));

      return formattedSchedules;
    } catch (err: any) {
      console.error("❌ Erro ao carregar escala:", err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Atualizar escala (troca manual)
  const updateSchedule = async (
    id: string,
    employeeId: string,
    notes?: string
  ) => {
    setLoading(true);
    try {
      console.log(`📡 Atualizando escala ${id}...`);
      const response = await api.put(`/schedules/${id}`, {
        employee_id: employeeId,
        notes: notes,
      });
      console.log("✅ Escala atualizada:", response.data);

      // Recarregar a escala atual
      const currentDate = new Date();
      await loadSchedule(currentDate.getFullYear(), currentDate.getMonth() + 1);

      return response.data;
    } catch (err: any) {
      console.error("❌ Erro ao atualizar escala:", err);
      setError(err.response?.data?.error || "Erro ao atualizar escala");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Implementar as funções
  const loadManualStarts = async () => {
    try {
      const response = await api.get("/manual-starts");
      return response.data;
    } catch (error) {
      console.error("Erro ao carregar configurações manuais:", error);
      return [];
    }
  };

  const addManualStart = async (
    employee1Id: string,
    employee2Id: string,
    startDate: string,
    dayType: string
  ) => {
    try {
      await api.post("/manual-starts", {
        employee1_id: employee1Id,
        employee2_id: employee2Id,
        start_date: startDate,
        day_type: dayType,
      });
    } catch (error) {
      console.error("Erro ao adicionar configuração manual:", error);
      throw error;
    }
  };

  const deleteManualStart = async (id: string) => {
    try {
      await api.delete(`/manual-starts/${id}`);
    } catch (error) {
      console.error("Erro ao remover configuração manual:", error);
      throw error;
    }
  };
  // DELETE SCHEDULE BY MONTH
  const deleteScheduleByMonth = async (year: number, month: number) => {
    setLoading(true);
    try {
      console.log(`🗑️ Excluindo escala para ${month}/${year}...`);

      // Excluir do backend
      await api.delete(`/generate-schedule/${year}/${month}`);

      // Excluir do localStorage
      const storageKey = `schedules_${year}_${month}`;
      localStorage.removeItem(storageKey);

      // Limpar schedules do estado
      setSchedules([]);

      console.log(`✅ Escala de ${month}/${year} excluída com sucesso!`);
    } catch (err: any) {
      console.error("❌ Erro ao excluir escala:", err);
      setError(err.response?.data?.error || "Erro ao excluir escala");
      throw err;
    } finally {
      setLoading(false);
    }
  };
  // REPLACE EMPLOYEE - Versão corrigida

  // REPLACE EMPLOYEE - Substituição estrutural (VERSÃO CORRIGIDA)
  const replaceEmployee = async (
    oldEmployeeId: string,
    newEmployeeId: string
  ) => {
    setLoading(true);
    try {
      console.log(
        `🔄 Substituindo funcionário ${oldEmployeeId} por ${newEmployeeId}`
      );

      // RECARREGAR FUNCIONÁRIOS PARA GARANTIR DADOS ATUALIZADOS
      await loadEmployees();

      // Buscar dados dos funcionários (usando String para comparação)
      const oldEmployee = employees.find(
        (e) => String(e.id) === String(oldEmployeeId)
      );
      const newEmployee = employees.find(
        (e) => String(e.id) === String(newEmployeeId)
      );

      console.log("Old Employee:", oldEmployee);
      console.log("New Employee:", newEmployee);

      if (!oldEmployee || !newEmployee) {
        throw new Error(
          `Funcionário não encontrado! Old: ${oldEmployeeId}, New: ${newEmployeeId}`
        );
      }

      // Verificar se o novo funcionário está ativo
      if (newEmployee.status !== "active") {
        throw new Error(
          `${newEmployee.name} está com status ${newEmployee.status}. É necessário estar ATIVO!`
        );
      }

      // 1. Verificar incompatibilidades do novo funcionário
      const incompatibilities = await loadIncompatibilities();
      const hasIncompatibility = incompatibilities.some(
        (inc: any) =>
          String(inc.employee_id) === String(newEmployeeId) ||
          String(inc.incompatible_with) === String(newEmployeeId)
      );

      if (hasIncompatibility) {
        throw new Error(
          `O funcionário ${newEmployee.name} tem incompatibilidades cadastradas! Remova as incompatibilidades primeiro.`
        );
      }

      // 2. Buscar grupos fixos
      let groups = await loadFixedGroups();
      let groupsUpdated = false;

      // 3. Substituir nos grupos fixos
      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        if (!group || !group[0] || !group[1]) continue;

        if (String(group[0].id) === String(oldEmployeeId)) {
          groups[i][0] = newEmployee;
          groupsUpdated = true;
          console.log(`✅ Substituído no Grupo ${i + 1} (posição 1)`);
        }
        if (String(group[1].id) === String(oldEmployeeId)) {
          groups[i][1] = newEmployee;
          groupsUpdated = true;
          console.log(`✅ Substituído no Grupo ${i + 1} (posição 2)`);
        }
      }

      if (groupsUpdated) {
        await saveFixedGroups(groups);
        console.log("✅ Grupos fixos atualizados");
      } else {
        console.log("ℹ️ Funcionário não encontrado em nenhum grupo fixo");
      }

      // 4. Atualizar configurações manuais
      const manualStarts = await loadManualStarts();
      for (const start of manualStarts) {
        if (String(start.employee1_id) === String(oldEmployeeId)) {
          await addManualStart(
            newEmployeeId,
            start.employee2_id,
            start.start_date,
            start.day_type
          );
          await deleteManualStart(start.id);
          console.log(
            `✅ Configuração manual atualizada (data: ${start.start_date})`
          );
        }
        if (String(start.employee2_id) === String(oldEmployeeId)) {
          await addManualStart(
            start.employee1_id,
            newEmployeeId,
            start.start_date,
            start.day_type
          );
          await deleteManualStart(start.id);
          console.log(
            `✅ Configuração manual atualizada (data: ${start.start_date})`
          );
        }
      }

      // 5. Atualizar status do funcionário antigo para "inactive"
      await updateEmployee(oldEmployeeId, { status: "inactive" });
      console.log(`✅ Funcionário ${oldEmployee.name} marcado como INATIVO`);

      // 6. Recarregar funcionários para atualizar a lista
      await loadEmployees();

      alert(
        `✅ ${oldEmployee.name} foi substituído por ${newEmployee.name} com sucesso!`
      );
    } catch (err: any) {
      console.error("❌ Erro detalhado:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  return (
    <ScheduleContext.Provider
      value={{
        employees,
        schedules,
        loading,
        error,
        loadEmployees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        loadIncompatibilities,
        addIncompatibility,
        deleteIncompatibility,
        loadFixedGroups,
        generateFixedGroups,
        saveFixedGroups,
        getAvailableEmployeesForSwap,
        getSchedulesByDate,
        getEmployeeById,
        generateSchedule,
        loadSchedule,
        updateSchedule,
        loadManualStarts,
        addManualStart,
        deleteManualStart,
        deleteScheduleByMonth,
        replaceEmployee,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => {
  const context = useContext(ScheduleContext);
  if (!context) {
    throw new Error("useSchedule must be used within ScheduleProvider");
  }
  return context;
};
