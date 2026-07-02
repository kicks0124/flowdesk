"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import {
  deleteProject,
  updateProjectInline,
} from "@/app/actions/project-mutations";
import { generateTasksFromMemo } from "@/app/actions/ai-tasks";
import {
  dismissProjectAlert,
  restoreProjectAlert,
  toggleTaskDone,
  updateProjectStepper,
} from "@/app/actions/project-detail";
import { AiTaskSuggestions } from "@/components/dashboard/ai-task-suggestions";
import { InlineEditableText } from "@/components/dashboard/inline-editable-text";
import { ProjectFormModal } from "@/components/dashboard/project-form-modal";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_LABELS,
  getPhaseStepperIndex,
  PHASE_LABELS,
  PHASE_STEPPER,
} from "@/lib/constants/project";
import {
  badgeBaseClassName,
  CATEGORY_BADGE_CLASSES,
  PHASE_BADGE_CLASSES,
} from "@/lib/constants/project-colors";
import { formatDateForInput, formatShortDate, getRemainingDays, getTimelineUrgencyColorClass, isOverdue } from "@/lib/date";
import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";
import { formatYen } from "@/lib/format";
import { useSelectedProject } from "@/contexts/selected-project-context";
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
  isAlertDismissed: boolean;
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
  onProjectUpdated?: () => void;
  onDeleted?: () => void;
};

export function PaneCDetail({
  project: initialProject,
  clients,
  categoryFilter,
  onProjectUpdated,
  onDeleted,
}: PaneCDetailProps) {
  const router = useRouter();
  const { setSelectedProjectId } = useSelectedProject();
  const [isPending, startTransition] = useTransition();
  const [project, setProject] = useState(initialProject);
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [aiSuggestedTasks, setAiSuggestedTasks] = useState<string[] | null>(
    null,
  );
  const [aiError, setAiError] = useState<string | null>(null);
  const [isAiPending, startAiTransition] = useTransition();

  useEffect(() => {
    setProject(initialProject);
    setAiSuggestedTasks(null);
    setAiError(null);
  }, [initialProject]);

  const currentStepperIndex = getPhaseStepperIndex(project);
  const remainingDays = getRemainingDays(project.dueDate);
  const overdue = !project.archived && isOverdue(project.dueDate);
  const showDismissAlertButton = overdue && !project.isAlertDismissed;
  const showRestoreAlertButton = project.isAlertDismissed;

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

  const handleAddAiTasks = (
    tasks: Array<{
      id: string;
      title: string;
      isDone: boolean;
      dueDate: null;
    }>,
  ) => {
    setProject((current) => ({
      ...current,
      tasks: [...current.tasks, ...tasks],
    }));
    router.refresh();
  };

  const handleGenerateAiTasks = () => {
    setAiError(null);

    startAiTransition(async () => {
      const result = await generateTasksFromMemo(project.memo ?? "");

      if (!result.success) {
        setAiError(result.error);
        setAiSuggestedTasks(null);
        return;
      }

      setAiSuggestedTasks(result.tasks);
    });
  };

  const handleDismissAlert = () => {
    setError(null);

    startTransition(async () => {
      const result = await dismissProjectAlert(project.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setProject((current) => ({
        ...current,
        isAlertDismissed: result.isAlertDismissed,
      }));
      router.refresh();
    });
  };

  const handleRestoreAlert = () => {
    setError(null);

    startTransition(async () => {
      const result = await restoreProjectAlert(project.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setProject((current) => ({
        ...current,
        isAlertDismissed: result.isAlertDismissed,
      }));
      router.refresh();
    });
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
      setSelectedProjectId(null);
      onDeleted?.();
      router.refresh();
    });
  };

  return (
    <>
      <div className="flex h-full flex-col">
        <header className="border-b-[0.5px] border-border px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-muted-foreground">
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
                className="text-[12px]"
              >
                編集
              </Button>
              <Button
                type="button"
                size="xs"
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                className="text-[12px]"
              >
                削除
              </Button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                badgeBaseClassName,
                "rounded-full px-2.5",
                PHASE_BADGE_CLASSES[project.phase],
              )}
            >
              {PHASE_LABELS[project.phase]}
            </span>
            <span
              className={cn(
                badgeBaseClassName,
                CATEGORY_BADGE_CLASSES[project.category],
              )}
            >
              {CATEGORY_LABELS[project.category]}
            </span>
            <span className="text-[13px] font-medium tabular-nums">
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
                      "truncate rounded px-0.5 text-[11px] transition-colors",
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
                    <span className="text-[11px] text-muted-foreground/40">
                      ›
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="space-y-3 border-b-[0.5px] border-border px-4 py-3">
          <div>
            <p className="text-[12px] text-muted-foreground">納期</p>
            <p className="mt-0.5 text-base font-medium tabular-nums text-foreground">
              {formatShortDate(project.dueDate)}
            </p>
            <p
              className={cn(
                "mt-0.5 text-[11px] tabular-nums",
                getTimelineUrgencyColorClass(remainingDays),
              )}
            >
              残り{remainingDays}日
            </p>
          </div>
          <div>
            <p className="text-[12px] text-muted-foreground">金額</p>
            <p className="mt-0.5 text-base font-medium tabular-nums text-foreground">
              {formatYen(project.amount)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">税別</p>
          </div>
          {(showDismissAlertButton || showRestoreAlertButton) && (
            <div>
              {showDismissAlertButton && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isPending}
                  onClick={handleDismissAlert}
                  className="bg-[#EF9F27] text-[12px] text-white hover:bg-[#EF9F27]/90"
                >
                  対応済みにする
                </Button>
              )}
              {showRestoreAlertButton && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={handleRestoreAlert}
                  className="text-[12px] text-muted-foreground"
                >
                  要対応に戻す
                </Button>
              )}
            </div>
          )}
        </div>

        <section className="flex-1 overflow-y-auto px-4 py-3">
          <h2 className="text-[13px] font-medium text-muted-foreground">
            タスク
          </h2>
          {error && (
            <p className="mt-2 text-[12px] text-destructive">{error}</p>
          )}
          {project.tasks.length === 0 ? (
            <p className="mt-2 text-[13px] text-muted-foreground">
              タスクはありません
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {project.tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start gap-2 text-[13px]"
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
                      <p className="mt-0.5 text-[12px] text-muted-foreground tabular-nums">
                        {formatShortDate(task.dueDate)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4">
            <h2 className="text-[13px] font-medium text-muted-foreground">
              メモ
            </h2>
            <div className="relative mt-2">
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={isAiPending}
                onClick={handleGenerateAiTasks}
                className="absolute top-2 right-2 z-10 text-[12px]"
              >
                {isAiPending ? "生成中..." : "AIでタスクを生成"}
              </Button>
              <InlineEditableText
                value={project.memo ?? ""}
                multiline
                placeholder="メモを追加..."
                onSave={(value) => handleInlineSave("memo", value)}
                className="min-h-20 rounded-md border border-border px-3 pt-9 pb-2 whitespace-pre-wrap leading-relaxed hover:bg-muted/20"
                inputClassName="min-h-20 resize-none rounded-md border-border px-3 pt-9 pb-2"
              />
            </div>
            {aiError && (
              <p className="mt-2 text-[12px] text-destructive">{aiError}</p>
            )}
            {aiSuggestedTasks && aiSuggestedTasks.length > 0 && (
              <AiTaskSuggestions
                projectId={project.id}
                tasks={aiSuggestedTasks}
                onAdded={handleAddAiTasks}
                onDismiss={() => setAiSuggestedTasks(null)}
              />
            )}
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
        onSuccess={() => {
          onProjectUpdated?.();
          router.refresh();
        }}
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
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              「{project.title}」を削除します。この操作は取り消せません。
            </p>
            {error && (
              <p className="mt-2 text-[13px] text-destructive">{error}</p>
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
