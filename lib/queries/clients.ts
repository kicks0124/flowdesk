import { prisma } from "@/lib/prisma";

export async function getClients() {
  return prisma.client.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}
