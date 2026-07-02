import { getDatePartsInTz } from "@/lib/date";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";

const TIMEZONE = "Asia/Tokyo";
const RECENT_MONTH_COUNT = 6;

export type DeliveredProject = {
  id: string;
  title: string;
  dueDate: Date;
  updatedAt: Date;
  archived: boolean;
  category: ProjectCategory;
  client: { name: string };
};

export type DeliveredMonthGroup = {
  monthKey: string;
  label: string;
  projects: DeliveredProject[];
};

function getMonthKey(date: Date, timeZone = TIMEZONE) {
  const { year, month } = getDatePartsInTz(date, timeZone);
  return `${year}-${String(month).padStart(2, "0")}`;
}

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-");
  return `${year}年${Number(month)}月`;
}

function getRecentMonthKeySet(timeZone = TIMEZONE) {
  const { year, month } = getDatePartsInTz(new Date(), timeZone);
  const keys = new Set<string>();

  for (let index = 0; index < RECENT_MONTH_COUNT; index += 1) {
    const date = new Date(Date.UTC(year, month - 1 - index, 1));
    keys.add(getMonthKey(date, timeZone));
  }

  return keys;
}

export function groupDeliveredProjectsByMonth(projects: DeliveredProject[]) {
  const grouped = new Map<string, DeliveredProject[]>();

  for (const project of projects) {
    const monthKey = getMonthKey(project.updatedAt);
    const current = grouped.get(monthKey) ?? [];
    current.push(project);
    grouped.set(monthKey, current);
  }

  const sortedMonthKeys = [...grouped.keys()].sort((a, b) => b.localeCompare(a));
  const recentMonthKeys = getRecentMonthKeySet();

  const toMonthGroup = (monthKey: string): DeliveredMonthGroup => ({
    monthKey,
    label: formatMonthLabel(monthKey),
    projects: (grouped.get(monthKey) ?? []).sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
    ),
  });

  const recentGroups = sortedMonthKeys
    .filter((monthKey) => recentMonthKeys.has(monthKey))
    .map(toMonthGroup);

  const olderGroups = sortedMonthKeys
    .filter((monthKey) => !recentMonthKeys.has(monthKey))
    .map(toMonthGroup);

  return { recentGroups, olderGroups };
}
