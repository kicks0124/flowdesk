"use server";

import { revalidatePath } from "next/cache";

import { PHASE_STEPPER } from "@/lib/constants/project";
import { ProjectPhase } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export type ProjectDetailActionResult =
  | { success: false; error: string }
  | {
      success: true;
      phase: ProjectPhase;
      step: string;
      archived: boolean;
    };

export type ToggleTaskResult =
  | { success: false; error: string }
  | { success: true; taskId: string; isDone: boolean };

export async function toggleTaskDone(taskId: string): Promise<ToggleTaskResult> {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    return { success: false, error: "タスクが見つかりません" };
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { isDone: !task.isDone },
  });

  revalidatePath("/");

  return {
    success: true,
    taskId: updated.id,
    isDone: updated.isDone,
  };
}

export async function updateProjectStepper(
  projectId: string,
  stepperIndex: number,
): Promise<ProjectDetailActionResult> {
  const stepperItem = PHASE_STEPPER[stepperIndex];

  if (!stepperItem) {
    return { success: false, error: "フェーズが不正です" };
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: {
      phase: stepperItem.phase,
      step: stepperItem.step,
      archived: stepperItem.phase === ProjectPhase.COMPLETED,
    },
  });

  revalidatePath("/");

  return {
    success: true,
    phase: updated.phase,
    step: updated.step,
    archived: updated.archived,
  };
}
