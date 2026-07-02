import { getLastMonthRange, getMonthRange, getTodayRange } from "@/lib/date";
import { prisma } from "@/lib/prisma";

export async function getActionRequiredProjects() {
  const { start: todayStart } = getTodayRange();

  return prisma.project.findMany({
    where: {
      archived: false,
      phase: { not: "COMPLETED" },
      dueDate: { lt: todayStart },
    },
    include: { client: true },
    orderBy: { dueDate: "asc" },
  });
}

export async function getTodaysTasks() {
  const { start, end } = getTodayRange();

  return prisma.task.findMany({
    where: {
      isDone: false,
      dueDate: { gte: start, lt: end },
      project: { archived: false },
    },
    include: {
      project: {
        include: { client: true },
      },
    },
    orderBy: [{ dueDate: "asc" }, { sortOrder: "asc" }],
  });
}

export async function getConfirmedRevenueThisMonth() {
  const { start, end } = getMonthRange();

  const result = await prisma.project.aggregate({
    where: {
      phase: "COMPLETED",
      updatedAt: { gte: start, lt: end },
    },
    _sum: { amount: true },
  });

  return result._sum.amount ?? 0;
}

export async function getConfirmedRevenueLastMonth() {
  const { start, end } = getLastMonthRange();

  const result = await prisma.project.aggregate({
    where: {
      phase: "COMPLETED",
      updatedAt: { gte: start, lt: end },
    },
    _sum: { amount: true },
  });

  return result._sum.amount ?? 0;
}

export async function getPaneAData() {
  const [
    actionRequired,
    todaysTasks,
    confirmedRevenueThisMonth,
    confirmedRevenueLastMonth,
  ] = await Promise.all([
    getActionRequiredProjects(),
    getTodaysTasks(),
    getConfirmedRevenueThisMonth(),
    getConfirmedRevenueLastMonth(),
  ]);

  return {
    actionRequired,
    todaysTasks,
    confirmedRevenueThisMonth,
    confirmedRevenueLastMonth,
  };
}
