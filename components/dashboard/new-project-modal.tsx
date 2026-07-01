"use client";

import { GripVertical, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { createProject } from "@/app/actions/create-project";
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
import { buildProjectHref } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type ClientOption = {
  id: string;
  name: string;
};

type TaskDraft = {
  id: string;
  title: string;
};

type NewProjectModalProps = {
  clients: ClientOption[];
  categoryFilter: string;
};

const fieldClassName =
  "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[11px] outline-none focus-visible:border-violet-500 focus-visible:ring-1 focus-visible:ring-violet-500/40";

const labelClassName = "mb-1 block text-[10px] text-muted-foreground";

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
          key={task.id}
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
            onClick={() => onChange(tasks.filter((item) => item.id !== task.id))}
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
            { id: crypto.randomUUID(), title: "" },
          ])
        }
        className="flex items-center gap-1 text-[10px] text-violet-400 hover:underline"
      >
        <Plus className="size-3" />
        タスクを追加
      </button>
    </div>
  );
}

export function NewProjectModal({
  clients,
  categoryFilter,
}: NewProjectModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [clientMode, setClientMode] = useState<"existing" | "new">(
    clients.length > 0 ? "existing" : "new",
  );
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [clientName, setClientName] = useState("");
  const [category, setCategory] = useState<ProjectCategory>(
    ProjectCategory.WEB,
  );
  const [phase, setPhase] = useState<ProjectPhase>(
    ProjectPhase.CONSULTATION_ESTIMATE,
  );
  const [dueDate, setDueDate] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [tasks, setTasks] = useState<TaskDraft[]>(() =>
    createTaskDraftsFromTemplate(ProjectCategory.WEB),
  );

  const resetForm = () => {
    setTitle("");
    setClientMode(clients.length > 0 ? "existing" : "new");
    setClientId(clients[0]?.id ?? "");
    setClientName("");
    setCategory(ProjectCategory.WEB);
    setPhase(ProjectPhase.CONSULTATION_ESTIMATE);
    setDueDate("");
    setAmount("");
    setMemo("");
    setTasks(createTaskDraftsFromTemplate(ProjectCategory.WEB));
    setError(null);
  };

  useEffect(() => {
    if (open) {
      setTasks(createTaskDraftsFromTemplate(category));
    }
  }, [category, open]);

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await createProject({
        title,
        clientMode,
        clientId: clientMode === "existing" ? clientId : undefined,
        clientName: clientMode === "new" ? clientName : undefined,
        category,
        phase,
        dueDate: dueDate || undefined,
        amount: amount ? Number(amount) : undefined,
        memo: memo || undefined,
        tasks,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      handleClose();
      router.refresh();
      router.push(buildProjectHref(result.projectId, categoryFilter));
    });
  };

  return (
    <>
      <Button
        type="button"
        size="xs"
        variant="outline"
        onClick={() => setOpen(true)}
        className="text-[10px]"
      >
        + 新規案件
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="閉じる"
            className="absolute inset-0 bg-black/60"
            onClick={handleClose}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-project-title"
            className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col rounded-lg border border-border bg-card shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <h2 id="new-project-title" className="text-sm font-semibold">
                  新規案件登録
                </h2>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  必須項目を入力して案件を登録します
                </p>
              </div>
              <Button variant="ghost" size="icon-xs" onClick={handleClose}>
                ✕
              </Button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                <div>
                  <label className={labelClassName} htmlFor="project-title">
                    案件名 <span className="text-destructive">*</span>
                  </label>
                  <input
                    id="project-title"
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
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
                      onClick={() => setClientMode("existing")}
                      disabled={clients.length === 0}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px]",
                        clientMode === "existing"
                          ? "bg-foreground text-background"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      既存から選択
                    </button>
                    <button
                      type="button"
                      onClick={() => setClientMode("new")}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px]",
                        clientMode === "new"
                          ? "bg-foreground text-background"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      新規入力
                    </button>
                  </div>
                  {clientMode === "existing" ? (
                    <select
                      required
                      value={clientId}
                      onChange={(event) => setClientId(event.target.value)}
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
                      value={clientName}
                      onChange={(event) => setClientName(event.target.value)}
                      className={fieldClassName}
                      placeholder="例: 〇〇クリニック"
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClassName} htmlFor="project-category">
                      カテゴリ <span className="text-destructive">*</span>
                    </label>
                    <select
                      id="project-category"
                      required
                      value={category}
                      onChange={(event) =>
                        setCategory(event.target.value as ProjectCategory)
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
                    <label className={labelClassName} htmlFor="project-phase">
                      フェーズ <span className="text-destructive">*</span>
                    </label>
                    <select
                      id="project-phase"
                      required
                      value={phase}
                      onChange={(event) =>
                        setPhase(event.target.value as ProjectPhase)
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
                    <label className={labelClassName} htmlFor="project-due-date">
                      納期
                    </label>
                    <input
                      id="project-due-date"
                      type="date"
                      value={dueDate}
                      onChange={(event) => setDueDate(event.target.value)}
                      className={fieldClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName} htmlFor="project-amount">
                      金額（税別）
                    </label>
                    <input
                      id="project-amount"
                      type="number"
                      min={0}
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      className={fieldClassName}
                      placeholder="150000"
                    />
                  </div>
                </div>

                <div>
                  <span className={labelClassName}>タスク</span>
                  <p className="mb-2 text-[10px] text-muted-foreground">
                    カテゴリに応じて自動入力されます。ドラッグで並び替えできます。
                  </p>
                  <TaskDraftList tasks={tasks} onChange={setTasks} />
                </div>

                <div>
                  <label className={labelClassName} htmlFor="project-memo">
                    メモ
                  </label>
                  <textarea
                    id="project-memo"
                    value={memo}
                    onChange={(event) => setMemo(event.target.value)}
                    rows={3}
                    className={cn(fieldClassName, "resize-none")}
                    placeholder="打ち合わせメモなど"
                  />
                </div>

                {error && (
                  <p className="text-[11px] text-destructive">{error}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  disabled={isPending}
                >
                  キャンセル
                </Button>
                <Button type="submit" size="sm" disabled={isPending}>
                  {isPending ? "登録中..." : "登録する"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
