"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import {
  deleteProject,
  updateProjectInline,
} from "@/app/actions/project-mutations";
import { updateProjectStepper, toggleTaskDone } from "@/app/actions/project-detail";
import { InlineEditableText } from "@/components/dashboard/inline-editable-text";
import { ProjectFormModal } from "@/components/dashboard/project-form-modal";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_LABELS,
  getPhaseStepperIndex,
  PHASE_LABELS,
  PHASE_STEPPER,
} from "@/lib/constants/project";
import { formatDateForInput, formatShortDate } from "@/lib/date";
import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";
import { formatYen } from "@/lib/format";
import { buildDashboardHref } from "@/lib/navigation";
import type { ClientOption, ProjectFormInitialValues } from "@/lib/project-form";
import { cn } from "@/lib/utils";

type TaskItem = {
  id: string;
  title: string;
  isDone: boolean;
  dueDate: Date | null;
};

type ProjectDetail = {
  id: string;
  title: string;
  phase: ProjectPhase;
  step: string;
  archived: boolean;
  category: ProjectCategory;
  amount: number;
  dueDate: Date;
  memo: string | null;
  clientId: string;
  client: { name: string };
  tasks: TaskItem[];
};

type PaneCDetailProps = {
  project: ProjectDetail;
  clients: ClientOption[];
  categoryFilter: string;
};

export function PaneCDetail({
  project: initialProject,
  clients,
  categoryFilter,
}: PaneCDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [project, setProject] = useState(initialProject);
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    setProject(initialProject);
  }, [initialProject]);

  const currentStepperIndex = getPhaseStepperIndex(project);

  const editInitialValues = useMemo<ProjectFormInitialValues>(
    () => ({
      title: project.title,
      clientId: project.clientId,
      category: project.category,
      phase: project.phase,
      dueDate: formatDateForInput(project.dueDate),
      amount: project.amount > 0 ? String(project.amount) : "",
      memo: project.memo ?? "",
      tasks: project.tasks.map((task) => ({
        id: task.id,
        title: task.title,
      })),
    }),
    [project],
  );

  const handleToggleTask = (taskId: string) => {
    setError(null);
    setTogglingTaskId(taskId);

    startTransition(async () => {
      const result = await toggleTaskDone(taskId);
      setTogglingTaskId(null);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setProject((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === result.taskId
            ? { ...task, isDone: result.isDone }
            : task,
        ),
      }));
      router.refresh();
    });
  };

  const handleStepperClick = (index: number) => {
    if (index === currentStepperIndex || isPending) {
      return;
    }

    setError(null);

    startTransition(async () => {
      const result = await updateProjectStepper(project.id, index);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setProject((current) => ({
        ...current,
        phase: result.phase,
        step: result.step,
        archived: result.archived,
      }));
      router.refresh();
    });
  };

  const handleInlineSave = async (
    field: "title" | "memo",
    value: string,
  ): Promise<{ success: boolean; error?: string }> => {
    const result = await updateProjectInline(project.id, field, value);

    if (!result.success) {
      return { success: false, error: result.error };
    }

    setProject((current) => ({
      ...current,
      [field]: field === "memo" ? result.value || null : result.value,
    }));
    router.refresh();
    return { success: true };
  };

  const handleDelete = () => {
    setError(null);

    startTransition(async () => {
      const result = await deleteProject(project.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setDeleteOpen(false);
      router.push(buildDashboardHref(categoryFilter));
      router.refresh();
    });
  };

  return (
    <>
      <div className="flex h-full flex-col">
        <header className="border-b-[0.5px] border-border px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-muted-foreground">
                {project.client.name}
              </p>
              <div className="mt-0.5">
                <InlineEditableText
                  value={project.title}
                  displayAs="heading"
                  placeholder="案件名を入力"
                  onSave={(value) => handleInlineSave("title", value)}
                />
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setEditOpen(true)}
                className="text-[10px]"
              >
                編集
              </Button>
              <Button
                type="button"
                size="xs"
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                className="text-[10px]"
              >
                削除
              </Button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-muted px-2 py-0.5 text-[10px]">
              {PHASE_LABELS[project.phase]}
            </span>
            <span className="rounded bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
              {CATEGORY_LABELS[project.category]}
            </span>
            <span className="text-[11px] font-medium tabular-nums">
              {formatYen(project.amount)}
            </span>
          </div>
        </header>

        <div className="border-b-[0.5px] border-border px-4 py-3">
          <ol className="flex items-center gap-1">
            {PHASE_STEPPER.map((item, index) => {
              const isActive = index === currentStepperIndex;
              const isPast = index < currentStepperIndex;

              return (
                <li
                  key={item.label}
                  className="flex min-w-0 flex-1 items-center gap-1"
                >
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleStepperClick(index)}
                    className={cn(
                      "truncate rounded px-0.5 text-[9px] transition-colors",
                      isActive
                        ? "font-medium text-violet-400"
                        : isPast
                          ? "text-muted-foreground hover:text-foreground"
                          : "text-muted-foreground/50 hover:text-muted-foreground",
                      isPending && "cursor-wait opacity-70",
                    )}
                  >
                    {item.label}
                  </button>
                  {index < PHASE_STEPPER.length - 1 && (
                    <span className="text-[9px] text-muted-foreground/40">
                      ›
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="grid grid-cols-2 gap-3 border-b-[0.5px] border-border px-4 py-3">
          <div>
            <p className="text-[10px] text-muted-foreground">納期</p>
            <p className="mt-0.5 text-[11px] font-medium tabular-nums">
              {formatShortDate(project.dueDate)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">金額（税抜）</p>
            <p className="mt-0.5 text-[11px] font-medium tabular-nums">
              {formatYen(project.amount)}
            </p>
          </div>
        </div>

        <section className="flex-1 overflow-y-auto px-4 py-3">
          <h2 className="text-[11px] font-medium text-muted-foreground">
            タスク
          </h2>
          {error && (
            <p className="mt-2 text-[10px] text-destructive">{error}</p>
          )}
          {project.tasks.length === 0 ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              タスクはありません
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {project.tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start gap-2 text-[11px]"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.isDone}
                    aria-label={`${task.title}を${task.isDone ? "未完了" : "完了"}にする`}
                    disabled={isPending && togglingTaskId === task.id}
                    onClick={() => handleToggleTask(task.id)}
                    className={cn(
                      "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-sm border transition-colors",
                      task.isDone
                        ? "border-violet-500/50 bg-violet-500/20 text-violet-400"
                        : "border-muted-foreground/40 hover:border-violet-500/40",
                      isPending &&
                        togglingTaskId === task.id &&
                        "cursor-wait opacity-70",
                    )}
                  >
                    {task.isDone && <Check className="size-2.5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "leading-tight",
                        task.isDone && "text-muted-foreground line-through",
                      )}
                    >
                      {task.title}
                    </p>
                    {task.dueDate && (
                      <p className="mt-0.5 text-[10px] text-muted-foreground tabular-nums">
                        {formatShortDate(task.dueDate)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4">
            <h2 className="text-[11px] font-medium text-muted-foreground">
              メモ
            </h2>
            <div className="mt-2">
              <InlineEditableText
                value={project.memo ?? ""}
                multiline
                placeholder="メモを追加..."
                onSave={(value) => handleInlineSave("memo", value)}
                className="whitespace-pre-wrap leading-relaxed text-muted-foreground"
              />
            </div>
          </div>
        </section>
      </div>

      <ProjectFormModal
        mode="edit"
        open={editOpen}
        onClose={() => setEditOpen(false)}
        clients={clients}
        categoryFilter={categoryFilter}
        projectId={project.id}
        initialValues={editInitialValues}
        onSuccess={() => router.refresh()}
      />

      {deleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="閉じる"
            className="absolute inset-0 bg-black/60"
            onClick={() => setDeleteOpen(false)}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="relative z-10 w-full max-w-sm rounded-lg border border-border bg-card p-4 shadow-xl"
          >
            <h2 id="delete-project-title" className="text-sm font-semibold">
              案件を削除しますか？
            </h2>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              「{project.title}」を削除します。この操作は取り消せません。
            </p>
            {error && (
              <p className="mt-2 text-[11px] text-destructive">{error}</p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setDeleteOpen(false)}
                disabled={isPending}
              >
                キャンセル
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isPending}
              >
                {isPending ? "削除中..." : "削除する"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
