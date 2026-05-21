import { Schedule, Employee } from "../types";

export const STORAGE_KEYS = {
  SCHEDULES: "@schedule:schedules",
  EMPLOYEES: "@schedule:employees",
  USER: "@schedule:user",
} as const;

export const storage = {
  get: <T>(key: string): T | null => {
    const item = localStorage.getItem(key);
    if (item) {
      try {
        return JSON.parse(item);
      } catch {
        return null;
      }
    }
    return null;
  },

  set: <T>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove: (key: string): void => {
    localStorage.removeItem(key);
  },

  clear: (): void => {
    localStorage.clear();
  },
};
