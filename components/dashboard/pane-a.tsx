import { AlertTriangle } from "lucide-react";

import { formatShortDate } from "@/lib/date";
import { formatYen } from "@/lib/format";
import { getPaneAData } from "@/lib/queries/pane-a";
import { cn } from "@/lib/utils";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="px-3 pt-4 pb-2 text-[11px] font-medium tracking-wide text-muted-foreground">
      {children}
    </h2>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 py-2 text-[11px] text-muted-foreground">{children}</p>
  );
}

export async function PaneA() {
  const { actionRequired, todaysTasks, confirmedRevenueThisMonth } =
    await getPaneAData();

  return (
    <aside className="flex h-full flex-col text-foreground">
      <header className="border-b-[0.5px] border-border px-3 py-3">
        <h1 className="text-xs font-semibold">今日の状況</h1>
      </header>

      <SectionTitle>要対応</SectionTitle>
      {actionRequired.length === 0 ? (
        <EmptyState>対応が必要な案件はありません</EmptyState>
      ) : (
        <ul className="space-y-2 px-2">
          {actionRequired.map((project) => (
            <li
              key={project.id}
              className="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-2"
            >
              <div className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 size-3 shrink-0 text-destructive" />
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium leading-tight">
                    {project.title}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    納期 {formatShortDate(project.dueDate)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-destructive">
                    要対応
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle>今日のタスク</SectionTitle>
      {todaysTasks.length === 0 ? (
        <EmptyState>今日のタスクはありません</EmptyState>
      ) : (
        <ul className="space-y-1 px-2">
          {todaysTasks.map((task) => (
            <li
              key={task.id}
              className="flex items-start gap-2 rounded-md px-1.5 py-1.5 hover:bg-muted/50"
            >
              <span
                className={cn(
                  "mt-0.5 size-3 shrink-0 rounded-sm border border-muted-foreground/40",
                )}
                aria-hidden
              />
              <div className="min-w-0">
                <p className="text-[11px] leading-tight">{task.title}</p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {task.project.client.name}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto border-t-[0.5px] border-border p-3">
        <p className="text-[10px] text-muted-foreground">今月の売上</p>
        <p className="mt-1 text-lg font-semibold tabular-nums">
          {formatYen(confirmedRevenueThisMonth)}
        </p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">確定売上</p>
      </div>
    </aside>
  );
}
