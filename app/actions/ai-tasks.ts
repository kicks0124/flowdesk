"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

const CLAUDE_MODEL = "claude-sonnet-4-6";

export type GenerateTasksFromMemoResult =
  | { success: false; error: string }
  | { success: true; tasks: string[] };

export type AddAiSuggestedTasksResult =
  | { success: false; error: string }
  | {
      success: true;
      tasks: Array<{
        id: string;
        title: string;
        isDone: boolean;
        dueDate: null;
      }>;
    };

function buildPrompt(memo: string) {
  return `以下のメモから、この案件で対応すべきタスクを
3〜5件抽出してください。
タスクは具体的なアクションとして、
一行ずつ箇条書きで出力してください。
余分な説明は不要です。タスクのみを出力してください。

メモ：${memo}`;
}

function parseTaskSuggestions(text: string) {
  const tasks = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .replace(/^[-*•・]\s*/, "")
        .replace(/^\d+[.)]\s*/, "")
        .trim(),
    )
    .filter(Boolean);

  return [...new Set(tasks)].slice(0, 5);
}

export async function generateTasksFromMemo(
  memo: string,
): Promise<GenerateTasksFromMemoResult> {
  const trimmedMemo = memo.trim();

  if (!trimmedMemo) {
    return { success: false, error: "メモが空です" };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      error: "ANTHROPIC_API_KEY が設定されていません",
    };
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: buildPrompt(trimmedMemo),
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Anthropic API error:", errorBody);
      return {
        success: false,
        error: "タスクの生成に失敗しました",
      };
    }

    const data = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };

    const text = data.content
      ?.filter((block) => block.type === "text")
      .map((block) => block.text ?? "")
      .join("\n")
      .trim();

    if (!text) {
      return { success: false, error: "タスク候補を取得できませんでした" };
    }

    const tasks = parseTaskSuggestions(text);

    if (tasks.length === 0) {
      return { success: false, error: "タスク候補を取得できませんでした" };
    }

    return { success: true, tasks };
  } catch (error) {
    console.error("generateTasksFromMemo failed:", error);
    return { success: false, error: "タスクの生成に失敗しました" };
  }
}

export async function addAiSuggestedTasks(
  projectId: string,
  titles: string[],
): Promise<AddAiSuggestedTasksResult> {
  const normalizedTitles = titles.map((title) => title.trim()).filter(Boolean);

  if (normalizedTitles.length === 0) {
    return { success: false, error: "追加するタスクを選択してください" };
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });

  if (!project) {
    return { success: false, error: "案件が見つかりません" };
  }

  const maxSortOrder = await prisma.task.aggregate({
    where: { projectId },
    _max: { sortOrder: true },
  });

  const startOrder = (maxSortOrder._max.sortOrder ?? 0) + 1;

  const createdTasks = await prisma.$transaction(
    normalizedTitles.map((title, index) =>
      prisma.task.create({
        data: {
          projectId,
          title,
          sortOrder: startOrder + index,
        },
        select: {
          id: true,
          title: true,
          isDone: true,
          dueDate: true,
        },
      }),
    ),
  );

  revalidatePath("/");

  return {
    success: true,
    tasks: createdTasks.map((task) => ({
      id: task.id,
      title: task.title,
      isDone: task.isDone,
      dueDate: null,
    })),
  };
}
