import { AlertTriangle } from "lucide-react";

import { formatShortDate } from "@/lib/date";
import { formatYen, getRevenueChangeVsLastMonthPercent } from "@/lib/format";
import { getPaneAData } from "@/lib/queries/pane-a";
import { cn } from "@/lib/utils";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="px-3 pt-4 pb-2 text-[12px] font-medium tracking-wide text-muted-foreground">
      {children}
    </h2>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 py-2 text-[12px] text-muted-foreground">{children}</p>
  );
}

export async function PaneA() {
  const {
    actionRequired,
    todaysTasks,
    confirmedRevenueThisMonth,
    confirmedRevenueLastMonth,
  } = await getPaneAData();

  const revenueChangeVsLastMonth = getRevenueChangeVsLastMonthPercent(
    confirmedRevenueThisMonth,
    confirmedRevenueLastMonth,
  );

  return (
    <aside className="flex h-full flex-col text-foreground">
      <header className="border-b-[0.5px] border-border px-3 py-3">
        <h1 className="text-sm font-semibold">今日の状況</h1>
      </header>

      <SectionTitle>要対応</SectionTitle>
      {actionRequired.length === 0 ? (
        <EmptyState>対応が必要な案件はありません</EmptyState>
      ) : (
        <ul className="space-y-2 px-2">
          {actionRequired.map((project) => (
            <li
              key={project.id}
              className="rounded-md border border-red-200 bg-red-100 px-2.5 py-2"
            >
              <div className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 size-3 shrink-0 text-red-700" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium leading-tight text-red-900">
                    {project.title}
                  </p>
                  <p className="mt-1 text-[12px] text-red-800">
                    納期 {formatShortDate(project.dueDate)}
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium text-red-700">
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
                <p className="text-[13px] leading-tight">{task.title}</p>
                <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                  {task.project.title}
                </p>
                <p className="mt-0.5 text-[12px] tabular-nums text-muted-foreground">
                  納期 {formatShortDate(task.project.dueDate)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle>今月の売上</SectionTitle>
      <div className="px-3 pb-3">
        <p className="text-xl font-semibold tabular-nums">
          {formatYen(confirmedRevenueThisMonth)}
        </p>
        <p className="mt-0.5 text-[12px] text-muted-foreground">確定売上</p>
        {revenueChangeVsLastMonth !== null && (
          <p
            className={cn(
              "mt-1 text-[12px] font-medium",
              revenueChangeVsLastMonth > 0 && "text-[#1D9E75]",
              revenueChangeVsLastMonth < 0 && "text-[#E24B4A]",
              revenueChangeVsLastMonth === 0 && "text-muted-foreground",
            )}
          >
            {revenueChangeVsLastMonth > 0 &&
              `+${revenueChangeVsLastMonth}% 先月比`}
            {revenueChangeVsLastMonth < 0 &&
              `${revenueChangeVsLastMonth}% 先月比`}
            {revenueChangeVsLastMonth === 0 && "±0% 先月比"}
          </p>
        )}
      </div>
    </aside>
  );
}
