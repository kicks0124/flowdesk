import type { ProjectCategory, ProjectPhase } from "@/lib/generated/prisma/enums";

export type SerializedProjectDetail = {
  id: string;
  title: string;
  phase: ProjectPhase;
  step: string;
  archived: boolean;
  isAlertDismissed: boolean;
  category: ProjectCategory;
  amount: number;
  dueDate: string;
  memo: string | null;
  clientId: string;
  client: { name: string };
  tasks: {
    id: string;
    title: string;
    isDone: boolean;
    dueDate: string | null;
  }[];
};

export type ProjectDetailClient = {
  id: string;
  title: string;
  phase: ProjectPhase;
  step: string;
  archived: boolean;
  isAlertDismissed: boolean;
  category: ProjectCategory;
  amount: number;
  dueDate: Date;
  memo: string | null;
  clientId: string;
  client: { name: string };
  tasks: {
    id: string;
    title: string;
    isDone: boolean;
    dueDate: Date | null;
  }[];
};

export function deserializeProjectDetail(
  project: SerializedProjectDetail,
): ProjectDetailClient {
  return {
    ...project,
    dueDate: new Date(project.dueDate),
    tasks: project.tasks.map((task) => ({
      ...task,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
    })),
  };
}
