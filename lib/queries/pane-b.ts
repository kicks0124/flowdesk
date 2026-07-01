import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export async function getProjectsForPaneB(category?: ProjectCategory) {
  return prisma.project.findMany({
    where: category ? { category } : undefined,
    include: { client: true },
    orderBy: { dueDate: "asc" },
  });
}
