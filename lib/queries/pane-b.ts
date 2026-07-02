import type { CategoryFilterValue } from "@/lib/constants/project";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export async function getProjectsForPaneB(filter: CategoryFilterValue = "ALL") {
  if (filter === "DELIVERED") {
    return prisma.project.findMany({
      where: {
        archived: true,
        phase: "COMPLETED",
      },
      include: { client: true },
      orderBy: [{ updatedAt: "desc" }, { dueDate: "desc" }],
    });
  }

  const where: {
    archived: boolean;
    category?: ProjectCategory;
  } = {
    archived: false,
  };

  if (filter !== "ALL") {
    where.category = filter;
  }

  return prisma.project.findMany({
    where,
    include: { client: true },
    orderBy: { dueDate: "asc" },
  });
}
