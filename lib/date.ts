const TIMEZONE = "Asia/Tokyo";

export function getDatePartsInTz(date: Date, timeZone = TIMEZONE) {
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const [year, month, day] = formatted.split("-").map(Number);
  return { year, month, day };
}

export function getTodayRange(timeZone = TIMEZONE) {
  const { year, month, day } = getDatePartsInTz(new Date(), timeZone);
  const start = new Date(Date.UTC(year, month - 1, day));
  const end = new Date(Date.UTC(year, month - 1, day + 1));
  return { start, end };
}

export function getProjectDueWithinDaysRange(days: number, timeZone = TIMEZONE) {
  const { start } = getTodayRange(timeZone);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + days + 1);
  return { start, end };
}

export function getMonthRange(timeZone = TIMEZONE) {
  const { year, month } = getDatePartsInTz(new Date(), timeZone);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
}

export function getLastMonthRange(timeZone = TIMEZONE) {
  const { year, month } = getDatePartsInTz(new Date(), timeZone);
  const start = new Date(Date.UTC(year, month - 2, 1));
  const end = new Date(Date.UTC(year, month - 1, 1));
  return { start, end };
}

export function formatShortDate(date: Date) {
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

export function isOverdue(dueDate: Date) {
  const { start: todayStart } = getTodayRange();
  return dueDate < todayStart;
}

const DAY_MS = 1000 * 60 * 60 * 24;

export function getRemainingDays(dueDate: Date) {
  const { start: todayStart } = getTodayRange();
  const due = Date.UTC(
    dueDate.getUTCFullYear(),
    dueDate.getUTCMonth(),
    dueDate.getUTCDate(),
  );
  return Math.floor((due - todayStart.getTime()) / DAY_MS);
}

export function getRemainingDaysColorClass(remainingDays: number) {
  if (remainingDays <= 0) {
    return "text-red-500";
  }
  if (remainingDays <= 7) {
    return "text-violet-500";
  }
  if (remainingDays <= 14) {
    return "text-amber-500";
  }
  return "text-emerald-500";
}

export function getTimelineUrgencyColorClass(remainingDays: number) {
  if (remainingDays <= 0) {
    return "text-[#E24B4A]";
  }
  if (remainingDays <= 9) {
    return "text-[#BA7517]";
  }
  return "text-[#1D9E75]";
}

export function getDueDateColorClass(remainingDays: number) {
  return getRemainingDaysColorClass(remainingDays);
}

export function getDefaultDueDate() {
  const { start: todayStart } = getTodayRange();
  const date = new Date(todayStart);
  date.setUTCDate(date.getUTCDate() + 30);
  return date;
}

export function parseDateInput(value?: string) {
  if (!value) {
    return getDefaultDueDate();
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatDateForInput(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
