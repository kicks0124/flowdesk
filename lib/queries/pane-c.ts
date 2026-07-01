import { prisma } from "@/lib/prisma";

export async function getProjectDetail(projectId: string) {
  return prisma.project.findUnique({
    where: { id: projectId },
    include: {
      client: true,
      tasks: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}
