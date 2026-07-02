"use server";

import { revalidatePath } from "next/cache";

import { PHASE_STEPPER } from "@/lib/constants/project";
import { getTodayRange } from "@/lib/date";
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

export type AlertDismissalResult =
  | { success: false; error: string }
  | { success: true; isAlertDismissed: boolean };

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

export async function dismissProjectAlert(
  projectId: string,
): Promise<AlertDismissalResult> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  const { start: todayStart } = getTodayRange();

  if (project.archived) {
    return { success: false, error: "アーカイブ済みの案件は操作できません" };
  }

  if (project.dueDate >= todayStart) {
    return { success: false, error: "納期超過の案件のみ対応済みにできます" };
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: { isAlertDismissed: true },
  });

  revalidatePath("/");

  return { success: true, isAlertDismissed: updated.isAlertDismissed };
}

export async function restoreProjectAlert(
  projectId: string,
): Promise<AlertDismissalResult> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: { isAlertDismissed: false },
  });

  revalidatePath("/");

  return { success: true, isAlertDismissed: updated.isAlertDismissed };
}
