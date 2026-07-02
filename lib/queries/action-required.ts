import { getTodayRange } from "@/lib/date";

export function getActionRequiredWhere() {
  const { start: todayStart } = getTodayRange();

  return {
    archived: false,
    isAlertDismissed: false,
    dueDate: { lt: todayStart },
  } as const;
}
