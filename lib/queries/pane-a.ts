import {
  getLastMonthRange,
  getMonthRange,
  getProjectDueWithinDaysRange,
} from "@/lib/date";
import { getActionRequiredWhere } from "@/lib/queries/action-required";
import { prisma } from "@/lib/prisma";

export async function getActionRequiredProjects() {
  return prisma.project.findMany({
    where: getActionRequiredWhere(),
    include: { client: true },
    orderBy: { dueDate: "asc" },
  });
}

export async function getTodaysTasks() {
  const { start, end } = getProjectDueWithinDaysRange(7);

  return prisma.task.findMany({
    where: {
      isDone: false,
      project: {
        archived: false,
        dueDate: {
          gte: start,
          lt: end,
        },
      },
    },
    include: {
      project: {
        select: {
          title: true,
          dueDate: true,
        },
      },
    },
    orderBy: [{ project: { dueDate: "asc" } }, { sortOrder: "asc" }],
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
