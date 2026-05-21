export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  avatar?: string;
  phone?: string;
  department?: string;
  hireDate?: string;
  birthDate?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  avatar?: string;
  email?: string;
  phone?: string;
  department?: string;
  hireDate?: string;
  shift?: "day" | "night" | "rotating";
  status?: "active" | "inactive" | "vacation";
  incompatibleWith?: string[];
  preference?: "friday" | "saturday" | "both";
}

export interface Schedule {
  id: string;
  date: string;
  employeeId: string;
  shift: "day" | "night";
  notes?: string;
}

// CORRIGIDO: ManualGroupStart sem employeeName (será buscado do Employee)
export interface ManualGroupStart {
  id: string;
  employee1Id: string;
  employee2Id: string;
  startDate: string;
  dayType: "friday" | "saturday";
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface ScheduleState {
  schedules: Schedule[];
  employees: Employee[];
  manualGroupStarts: ManualGroupStart[];
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
