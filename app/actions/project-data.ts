"use server";

import { getClients } from "@/lib/queries/clients";
import { getProjectDetail } from "@/lib/queries/pane-c";
import type { SerializedProjectDetail } from "@/lib/project-serialize";

export async function fetchProjectDetail(
  projectId: string,
): Promise<SerializedProjectDetail | null> {
  const project = await getProjectDetail(projectId);

  if (!project) {
    return null;
  }

  return {
    id: project.id,
    title: project.title,
    phase: project.phase,
    step: project.step,
    archived: project.archived,
    isAlertDismissed: project.isAlertDismissed,
    category: project.category,
    amount: project.amount,
    dueDate: project.dueDate.toISOString(),
    memo: project.memo,
    clientId: project.clientId,
    client: { name: project.client.name },
    tasks: project.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      isDone: task.isDone,
      dueDate: task.dueDate?.toISOString() ?? null,
    })),
  };
}

export async function fetchClients() {
  return getClients();
}
