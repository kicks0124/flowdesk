import { getMonthRange, getRemainingDays, getTodayRange } from "@/lib/date";
import { prisma } from "@/lib/prisma";

export async function getTimelineProjects() {
  const projects = await prisma.project.findMany({
    include: { client: true },
  });

  return projects
    .map((project) => ({
      ...project,
      remainingDays: getRemainingDays(project.dueDate),
    }))
    .sort((a, b) => a.remainingDays - b.remainingDays);
}

export async function getConfirmedRevenueTotal() {
  const result = await prisma.project.aggregate({
    where: { phase: "COMPLETED" },
    _sum: { amount: true },
  });

  return result._sum.amount ?? 0;
}

export async function getRecurringRevenueTotal() {
  const result = await prisma.recurringContract.aggregate({
    where: { isActive: true },
    _sum: { monthlyAmount: true },
  });

  return result._sum.monthlyAmount ?? 0;
}

export async function getActiveRecurringContracts() {
  return prisma.recurringContract.findMany({
    where: { isActive: true },
    include: { client: true },
    orderBy: [{ client: { name: "asc" } }, { name: "asc" }],
  });
}

export async function getSalesForecast() {
  const result = await prisma.project.aggregate({
    where: { archived: false },
    _sum: { amount: true },
  });

  return result._sum.amount ?? 0;
}

export async function getMonthlySummary() {
  const { start: todayStart } = getTodayRange();
  const { start: monthStart, end: monthEnd } = getMonthRange();

  const [activeProjectCount, dueThisMonthCount, actionRequiredCount] =
    await Promise.all([
      prisma.project.count({ where: { archived: false } }),
      prisma.project.count({
        where: {
          archived: false,
          dueDate: { gte: monthStart, lt: monthEnd },
        },
      }),
      prisma.project.count({
        where: {
          archived: false,
          phase: { not: "COMPLETED" },
          dueDate: { lt: todayStart },
        },
      }),
    ]);

  return {
    activeProjectCount,
    dueThisMonthCount,
    actionRequiredCount,
  };
}

export async function getPaneDData() {
  const [
    timelineProjects,
    confirmedRevenue,
    recurringRevenue,
    recurringContracts,
    salesForecast,
    monthlySummary,
  ] = await Promise.all([
    getTimelineProjects(),
    getConfirmedRevenueTotal(),
    getRecurringRevenueTotal(),
    getActiveRecurringContracts(),
    getSalesForecast(),
    getMonthlySummary(),
  ]);

  return {
    timelineProjects,
    confirmedRevenue,
    recurringRevenue,
    monthlyTotal: confirmedRevenue + recurringRevenue,
    recurringContracts,
    salesForecast,
    monthlySummary,
  };
}
