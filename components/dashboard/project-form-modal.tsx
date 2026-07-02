"use client";

import { GripVertical, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  createProject,
  updateProject,
} from "@/app/actions/project-mutations";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_FORM_OPTIONS,
  createTaskDraftsFromTemplate,
  PHASE_FORM_OPTIONS,
} from "@/lib/constants/project";
import {
  ProjectCategory,
  ProjectPhase,
} from "@/lib/generated/prisma/enums";
import { useSelectedProject } from "@/contexts/selected-project-context";
import type {
  ClientOption,
  ProjectFormInitialValues,
  ProjectFormTaskInput,
} from "@/lib/project-form";
import { cn } from "@/lib/utils";

export const fieldClassName =
  "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus-visible:border-violet-500 focus-visible:ring-1 focus-visible:ring-violet-500/40";

export const labelClassName = "mb-1 block text-[12px] text-muted-foreground";

type TaskDraft = ProjectFormTaskInput & {
  key: string;
};

function toTaskDrafts(tasks: ProjectFormTaskInput[]): TaskDraft[] {
  return tasks.map((task) => ({
    ...task,
    key: task.id ?? crypto.randomUUID(),
  }));
}

function TaskDraftList({
  tasks,
  onChange,
}: {
  tasks: TaskDraft[];
  onChange: (tasks: TaskDraft[]) => void;
}) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const reorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) {
      return;
    }

    const next = [...tasks];
    const [removed] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, removed);
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      {tasks.map((task, index) => (
        <div
          key={task.key}
          draggable
          onDragStart={() => setDraggedIndex(index)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={() => {
            if (draggedIndex !== null) {
              reorder(draggedIndex, index);
            }
            setDraggedIndex(null);
          }}
          onDragEnd={() => setDraggedIndex(null)}
          className={cn(
            "flex items-center gap-1.5 rounded-md border border-border bg-muted/20 px-1.5 py-1",
            draggedIndex === index && "opacity-50",
          )}
        >
          <GripVertical className="size-3.5 shrink-0 cursor-grab text-muted-foreground" />
          <input
            value={task.title}
            onChange={(event) => {
              const next = [...tasks];
              next[index] = { ...task, title: event.target.value };
              onChange(next);
            }}
            className={cn(fieldClassName, "flex-1")}
          />
          <button
            type="button"
            aria-label="タスクを削除"
            onClick={() => onChange(tasks.filter((item) => item.key !== task.key))}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...tasks,
            { key: crypto.randomUUID(), title: "" },
          ])
        }
        className="flex items-center gap-1 text-[12px] text-violet-400 hover:underline"
      >
        <Plus className="size-3" />
        タスクを追加
      </button>
    </div>
  );
}

type ProjectFormModalProps = {
  mode: "create" | "edit";
  open: boolean;
  onClose: () => void;
  clients: ClientOption[];
  categoryFilter: string;
  projectId?: string;
  initialValues?: ProjectFormInitialValues;
  onSuccess?: (projectId: string) => void;
};

type FormState = {
  title: string;
  clientMode: "existing" | "new";
  clientId: string;
  clientName: string;
  category: ProjectCategory;
  phase: ProjectPhase;
  dueDate: string;
  amount: string;
  memo: string;
  tasks: TaskDraft[];
};

function getDefaultFormState(clients: ClientOption[]): FormState {
  return {
    title: "",
    clientMode: clients.length > 0 ? ("existing" as const) : ("new" as const),
    clientId: clients[0]?.id ?? "",
    clientName: "",
    category: ProjectCategory.WEB,
    phase: ProjectPhase.CONSULTATION_ESTIMATE,
    dueDate: "",
    amount: "",
    memo: "",
    tasks: toTaskDrafts(createTaskDraftsFromTemplate(ProjectCategory.WEB)),
  };
}

export function ProjectFormModal({
  mode,
  open,
  onClose,
  clients,
  categoryFilter,
  projectId,
  initialValues,
  onSuccess,
}: ProjectFormModalProps) {
  const router = useRouter();
  const { setSelectedProjectId } = useSelectedProject();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(() => getDefaultFormState(clients));

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === "edit" && initialValues) {
      setForm({
        title: initialValues.title,
        clientMode: "existing",
        clientId: initialValues.clientId,
        clientName: "",
        category: initialValues.category,
        phase: initialValues.phase,
        dueDate: initialValues.dueDate,
        amount: initialValues.amount,
        memo: initialValues.memo,
        tasks: toTaskDrafts(initialValues.tasks),
      });
      setError(null);
      return;
    }

    setForm(getDefaultFormState(clients));
    setError(null);
  }, [open, mode, initialValues, clients]);

  useEffect(() => {
    if (open && mode === "create") {
      setForm((current) => ({
        ...current,
        tasks: toTaskDrafts(createTaskDraftsFromTemplate(current.category)),
      }));
    }
  }, [form.category, open, mode]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const payload = {
      title: form.title,
      clientMode: form.clientMode,
      clientId: form.clientMode === "existing" ? form.clientId : undefined,
      clientName: form.clientMode === "new" ? form.clientName : undefined,
      category: form.category,
      phase: form.phase,
      dueDate: form.dueDate || undefined,
      amount: form.amount ? Number(form.amount) : undefined,
      memo: form.memo || undefined,
      tasks: form.tasks.map(({ id, title }) => ({ id, title })),
    };

    startTransition(async () => {
      const result =
        mode === "edit" && projectId
          ? await updateProject(projectId, payload)
          : await createProject(payload);

      if (!result.success) {
        setError(result.error);
        return;
      }

      onClose();
      onSuccess?.(result.projectId);
      router.refresh();

      if (mode === "create") {
        setSelectedProjectId(result.projectId);
      }
    });
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="閉じる"
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-form-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col rounded-lg border border-border bg-card shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2 id="project-form-title" className="text-sm font-semibold">
              {mode === "edit" ? "案件を編集" : "新規案件登録"}
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {mode === "edit"
                ? "案件情報を更新します"
                : "必須項目を入力して案件を登録します"}
            </p>
          </div>
          <Button variant="ghost" size="icon-xs" onClick={onClose}>
            ✕
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div>
              <label className={labelClassName} htmlFor="project-form-title-input">
                案件名 <span className="text-destructive">*</span>
              </label>
              <input
                id="project-form-title-input"
                required
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                className={fieldClassName}
                placeholder="例: クリニックLP"
              />
            </div>

            <div>
              <span className={labelClassName}>
                クライアント名 <span className="text-destructive">*</span>
              </span>
              <div className="mb-2 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      clientMode: "existing",
                    }))
                  }
                  disabled={clients.length === 0}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px]",
                    form.clientMode === "existing"
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  既存から選択
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({ ...current, clientMode: "new" }))
                  }
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px]",
                    form.clientMode === "new"
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  新規入力
                </button>
              </div>
              {form.clientMode === "existing" ? (
                <select
                  required
                  value={form.clientId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      clientId: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                >
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  required
                  value={form.clientName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      clientName: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                  placeholder="例: 〇〇クリニック"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClassName} htmlFor="project-form-category">
                  カテゴリ <span className="text-destructive">*</span>
                </label>
                <select
                  id="project-form-category"
                  required
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      category: event.target.value as ProjectCategory,
                    }))
                  }
                  className={fieldClassName}
                >
                  {CATEGORY_FORM_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClassName} htmlFor="project-form-phase">
                  フェーズ <span className="text-destructive">*</span>
                </label>
                <select
                  id="project-form-phase"
                  required
                  value={form.phase}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      phase: event.target.value as ProjectPhase,
                    }))
                  }
                  className={fieldClassName}
                >
                  {PHASE_FORM_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClassName} htmlFor="project-form-due-date">
                  納期
                </label>
                <input
                  id="project-form-due-date"
                  type="date"
                  value={form.dueDate}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      dueDate: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="project-form-amount">
                  金額（税別）
                </label>
                <input
                  id="project-form-amount"
                  type="number"
                  min={0}
                  value={form.amount}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      amount: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                  placeholder="150000"
                />
              </div>
            </div>

            <div>
              <span className={labelClassName}>タスク</span>
              <p className="mb-2 text-[12px] text-muted-foreground">
                {mode === "create"
                  ? "カテゴリに応じて自動入力されます。ドラッグで並び替えできます。"
                  : "ドラッグで並び替えできます。"}
              </p>
              <TaskDraftList
                tasks={form.tasks}
                onChange={(tasks) =>
                  setForm((current) => ({ ...current, tasks }))
                }
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="project-form-memo">
                メモ
              </label>
              <textarea
                id="project-form-memo"
                value={form.memo}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    memo: event.target.value,
                  }))
                }
                rows={3}
                className={cn(fieldClassName, "resize-none")}
                placeholder="打ち合わせメモなど"
              />
            </div>

            {error && <p className="text-[13px] text-destructive">{error}</p>}
          </div>

          <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              キャンセル
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending
                ? mode === "edit"
                  ? "更新中..."
                  : "登録中..."
                : mode === "edit"
                  ? "更新する"
                  : "登録する"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
