"use server";

import { revalidatePath } from "next/cache";

import { getStepForPhase } from "@/lib/constants/project";
import { parseDateInput } from "@/lib/date";
import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

import type { ProjectFormInput } from "@/lib/project-form";

export type ProjectMutationResult =
  | { success: true; projectId: string }
  | { success: false; error: string };

export type InlineUpdateResult =
  | { success: true; value: string }
  | { success: false; error: string };

async function resolveClientId(
  input: ProjectFormInput,
): Promise<{ error: string } | { clientId: string }> {
  if (input.clientMode === "existing") {
    if (!input.clientId) {
      return { error: "クライアントを選択してください" };
    }

    const existingClient = await prisma.client.findUnique({
      where: { id: input.clientId },
    });

    if (!existingClient) {
      return { error: "選択したクライアントが見つかりません" };
    }

    return { clientId: input.clientId };
  }

  const clientName = input.clientName?.trim();
  if (!clientName) {
    return { error: "クライアント名を入力してください" };
  }

  const client = await prisma.client.create({
    data: { name: clientName },
  });

  return { clientId: client.id };
}

function validateProjectInput(
  input: ProjectFormInput,
):
  | { error: string }
  | {
      title: string;
      amount: number;
      tasks: { id?: string; title: string }[];
      memo: string | null;
    } {
  const title = input.title.trim();
  if (!title) {
    return { error: "案件名を入力してください" };
  }

  if (!Object.values(ProjectCategory).includes(input.category)) {
    return { error: "カテゴリが不正です" };
  }

  if (!Object.values(ProjectPhase).includes(input.phase)) {
    return { error: "フェーズが不正です" };
  }

  const amount =
    input.amount !== undefined && input.amount !== null ? input.amount : 0;

  if (Number.isNaN(amount) || amount < 0) {
    return { error: "金額が不正です" };
  }

  const tasks = input.tasks
    .map((task) => ({
      id: task.id,
      title: task.title.trim(),
    }))
    .filter((task) => task.title.length > 0);

  return {
    title,
    amount,
    tasks,
    memo: input.memo?.trim() || null,
  };
}

export async function createProject(
  input: ProjectFormInput,
): Promise<ProjectMutationResult> {
  const validated = validateProjectInput(input);
  if ("error" in validated) {
    return { success: false, error: validated.error };
  }

  const clientResult = await resolveClientId(input);
  if ("error" in clientResult) {
    return { success: false, error: clientResult.error };
  }

  const project = await prisma.project.create({
    data: {
      title: validated.title,
      clientId: clientResult.clientId,
      category: input.category,
      phase: input.phase,
      step: getStepForPhase(input.phase),
      amount: validated.amount,
      dueDate: parseDateInput(input.dueDate),
      memo: validated.memo,
      archived: input.phase === ProjectPhase.COMPLETED,
      tasks: {
        create: validated.tasks.map((task, index) => ({
          title: task.title,
          sortOrder: index + 1,
        })),
      },
    },
  });

  revalidatePath("/");

  return { success: true, projectId: project.id };
}

export async function updateProject(
  projectId: string,
  input: ProjectFormInput,
): Promise<ProjectMutationResult> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { tasks: true },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  const validated = validateProjectInput(input);
  if ("error" in validated) {
    return { success: false, error: validated.error };
  }

  const clientResult = await resolveClientId(input);
  if ("error" in clientResult) {
    return { success: false, error: clientResult.error };
  }

  const existingTaskIds = new Set(project.tasks.map((task) => task.id));
  const keptTaskIds = validated.tasks
    .map((task) => task.id)
    .filter((id): id is string => Boolean(id && existingTaskIds.has(id)));

  await prisma.$transaction([
    prisma.project.update({
      where: { id: projectId },
      data: {
        title: validated.title,
        clientId: clientResult.clientId,
        category: input.category,
        phase: input.phase,
        step: getStepForPhase(input.phase),
        amount: validated.amount,
        dueDate: parseDateInput(input.dueDate),
        memo: validated.memo,
        archived: input.phase === ProjectPhase.COMPLETED,
      },
    }),
    prisma.task.deleteMany({
      where: {
        projectId,
        id: { notIn: keptTaskIds },
      },
    }),
    ...validated.tasks.map((task, index) => {
      if (task.id && existingTaskIds.has(task.id)) {
        return prisma.task.update({
          where: { id: task.id },
          data: {
            title: task.title,
            sortOrder: index + 1,
          },
        });
      }

      return prisma.task.create({
        data: {
          projectId,
          title: task.title,
          sortOrder: index + 1,
        },
      });
    }),
  ]);

  revalidatePath("/");

  return { success: true, projectId };
}

export async function deleteProject(
  projectId: string,
): Promise<ProjectMutationResult> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  await prisma.project.delete({
    where: { id: projectId },
  });

  revalidatePath("/");

  return { success: true, projectId };
}

export async function updateProjectInline(
  projectId: string,
  field: "title" | "memo",
  value: string,
): Promise<InlineUpdateResult> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  if (field === "title") {
    const title = value.trim();
    if (!title) {
      return { success: false, error: "案件名を入力してください" };
    }

    await prisma.project.update({
      where: { id: projectId },
      data: { title },
    });

    revalidatePath("/");
    return { success: true, value: title };
  }

  const memo = value.trim();
  await prisma.project.update({
    where: { id: projectId },
    data: { memo: memo || null },
  });

  revalidatePath("/");
  return { success: true, value: memo };
}
