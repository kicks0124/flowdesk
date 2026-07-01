import { PaneDRevenueSection } from "@/components/dashboard/pane-d-revenue-section";
import { TimelineItem } from "@/components/dashboard/timeline-item";
import { getCategoryFilterValue } from "@/lib/constants/project";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { getClients } from "@/lib/queries/clients";
import { getPaneDData } from "@/lib/queries/pane-d";
import { cn } from "@/lib/utils";

type PaneDProps = {
  category?: ProjectCategory;
  selectedProjectId?: string;
};

function SummaryRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-[11px] tabular-nums",
          highlight && "font-semibold text-destructive",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export async function PaneD({ category, selectedProjectId }: PaneDProps) {
  const categoryFilter = getCategoryFilterValue(category);
  const [paneData, clients] = await Promise.all([
    getPaneDData(),
    getClients(),
  ]);
  const {
    timelineProjects,
    confirmedRevenue,
    recurringRevenue,
    monthlyTotal,
    recurringContracts,
    salesForecast,
    monthlySummary,
  } = paneData;

  return (
    <aside className="flex h-full flex-col text-foreground">
      <header className="border-b-[0.5px] border-border px-3 py-3">
        <h1 className="text-xs font-semibold">納期タイムライン</h1>
      </header>

      <section className="max-h-[42%] overflow-y-auto border-b-[0.5px] border-border p-2">
        {timelineProjects.length === 0 ? (
          <p className="px-1 py-2 text-[10px] text-muted-foreground">
            案件がありません
          </p>
        ) : (
          <ul className="space-y-1.5 px-0.5">
            {timelineProjects.map((project) => (
              <li key={project.id}>
                <TimelineItem
                  id={project.id}
                  title={project.title}
                  dueDate={project.dueDate}
                  remainingDays={project.remainingDays}
                  selected={project.id === selectedProjectId}
                  categoryFilter={categoryFilter}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <PaneDRevenueSection
        confirmedRevenue={confirmedRevenue}
        recurringRevenue={recurringRevenue}
        monthlyTotal={monthlyTotal}
        salesForecast={salesForecast}
        recurringContracts={recurringContracts}
        clients={clients}
      />

      <section className="flex-1 p-3">
        <h2 className="text-[11px] font-medium">今月サマリー</h2>
        <div className="mt-2">
          <SummaryRow
            label="進行中案件数"
            value={monthlySummary.activeProjectCount}
          />
          <SummaryRow
            label="今月納品予定件数"
            value={monthlySummary.dueThisMonthCount}
          />
          <SummaryRow
            label="要対応件数"
            value={monthlySummary.actionRequiredCount}
            highlight={monthlySummary.actionRequiredCount > 0}
          />
        </div>
      </section>
    </aside>
  );
}
