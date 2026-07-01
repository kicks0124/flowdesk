"use server";

import { revalidatePath } from "next/cache";

import { getStepForPhase } from "@/lib/constants/project";
import { parseDateInput } from "@/lib/date";
import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export type CreateProjectInput = {
  title: string;
  clientMode: "existing" | "new";
  clientId?: string;
  clientName?: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  dueDate?: string;
  amount?: number;
  memo?: string;
  tasks: { title: string }[];
};

export type CreateProjectResult =
  | { success: true; projectId: string }
  | { success: false; error: string };

export async function createProject(
  input: CreateProjectInput,
): Promise<CreateProjectResult> {
  const title = input.title.trim();
  if (!title) {
    return { success: false, error: "案件名を入力してください" };
  }

  if (!Object.values(ProjectCategory).includes(input.category)) {
    return { success: false, error: "カテゴリが不正です" };
  }

  if (!Object.values(ProjectPhase).includes(input.phase)) {
    return { success: false, error: "フェーズが不正です" };
  }

  let clientId = input.clientId;

  if (input.clientMode === "existing") {
    if (!clientId) {
      return { success: false, error: "クライアントを選択してください" };
    }

    const existingClient = await prisma.client.findUnique({
      where: { id: clientId },
    });

    if (!existingClient) {
      return { success: false, error: "選択したクライアントが見つかりません" };
    }
  } else {
    const clientName = input.clientName?.trim();
    if (!clientName) {
      return { success: false, error: "クライアント名を入力してください" };
    }

    const client = await prisma.client.create({
      data: { name: clientName },
    });
    clientId = client.id;
  }

  const tasks = input.tasks
    .map((task) => ({ title: task.title.trim() }))
    .filter((task) => task.title.length > 0);

  const amount =
    input.amount !== undefined && input.amount !== null
      ? input.amount
      : 0;

  if (Number.isNaN(amount) || amount < 0) {
    return { success: false, error: "金額が不正です" };
  }

  const project = await prisma.project.create({
    data: {
      title,
      clientId: clientId!,
      category: input.category,
      phase: input.phase,
      step: getStepForPhase(input.phase),
      amount,
      dueDate: parseDateInput(input.dueDate),
      memo: input.memo?.trim() || null,
      tasks: {
        create: tasks.map((task, index) => ({
          title: task.title,
          sortOrder: index + 1,
        })),
      },
    },
  });

  revalidatePath("/");

  return { success: true, projectId: project.id };
}
