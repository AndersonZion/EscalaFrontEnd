import { useSchedule as useScheduleContext } from "../contexts/ScheduleContext";

export const useSchedule = () => {
  const schedule = useScheduleContext();
  return schedule;
};
