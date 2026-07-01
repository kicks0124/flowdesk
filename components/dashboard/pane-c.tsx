import { Check } from "lucide-react";

import {
  CATEGORY_LABELS,
  PHASE_LABELS,
  STEP_LABELS,
} from "@/lib/constants/project";
import { formatShortDate } from "@/lib/date";
import { formatYen } from "@/lib/format";
import { getProjectDetail } from "@/lib/queries/pane-c";
import { cn } from "@/lib/utils";

const STEPS = [
  "CONSULTATION",
  "ESTIMATE",
  "PRODUCTION",
  "CONFIRMATION",
] as const;

type PaneCProps = {
  projectId?: string;
};

export async function PaneC({ projectId }: PaneCProps) {
  if (!projectId) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">案件を選択してください</p>
      </div>
    );
  }

  const project = await getProjectDetail(projectId);

  if (!project) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">
          案件が見つかりませんでした
        </p>
      </div>
    );
  }

  const currentStepIndex =
    project.step === "COMPLETED"
      ? STEPS.length
      : STEPS.indexOf(project.step as (typeof STEPS)[number]);

  return (
    <div className="flex h-full flex-col">
      <header className="border-b-[0.5px] border-border px-4 py-3">
        <p className="text-[10px] text-muted-foreground">
          {project.client.name}
        </p>
        <h1 className="mt-0.5 text-sm font-semibold">{project.title}</h1>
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
          {STEPS.map((step, index) => {
            const isActive =
              project.step === step ||
              (project.step === "COMPLETED" && step === "CONFIRMATION");
            const isPast =
              currentStepIndex >= 0 ? index < currentStepIndex : false;
            const isCompleted =
              project.step === "COMPLETED" || isPast;

            return (
              <li key={step} className="flex min-w-0 flex-1 items-center gap-1">
                <span
                  className={cn(
                    "truncate text-[9px]",
                    isActive
                      ? "font-medium text-violet-400"
                      : isCompleted
                        ? "text-muted-foreground"
                        : "text-muted-foreground/50",
                  )}
                >
                  {STEP_LABELS[step]}
                </span>
                {index < STEPS.length - 1 && (
                  <span className="text-[9px] text-muted-foreground/40">›</span>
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
        <h2 className="text-[11px] font-medium text-muted-foreground">タスク</h2>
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
                <span
                  className={cn(
                    "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-sm border",
                    task.isDone
                      ? "border-violet-500/50 bg-violet-500/20 text-violet-400"
                      : "border-muted-foreground/40",
                  )}
                >
                  {task.isDone && <Check className="size-2.5" />}
                </span>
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

        {project.memo && (
          <div className="mt-4">
            <h2 className="text-[11px] font-medium text-muted-foreground">
              メモ
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-[11px] leading-relaxed text-muted-foreground">
              {project.memo}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
