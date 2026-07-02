import { PaneBDeliveredList } from "@/components/dashboard/pane-b-delivered-list";
import { PaneBHeader } from "@/components/dashboard/pane-b-header";
import { ProjectCard } from "@/components/dashboard/project-card";
import {
  getCategoryFilterValue,
  PHASE_COLUMNS,
  type CategoryFilterValue,
} from "@/lib/constants/project";
import { PHASE_COLUMN_DOT_CLASSES } from "@/lib/constants/project-colors";
import { groupDeliveredProjectsByMonth } from "@/lib/delivered-projects";
import { getClients } from "@/lib/queries/clients";
import { getProjectsForPaneB } from "@/lib/queries/pane-b";
import { cn } from "@/lib/utils";

type PaneBProps = {
  filter?: CategoryFilterValue;
};

function PhaseSection({
  label,
  dotClassName,
  count,
  children,
  withDivider,
}: {
  label: string;
  dotClassName: string;
  count: number;
  children: React.ReactNode;
  withDivider?: boolean;
}) {
  return (
    <section
      className={withDivider ? "border-t-[0.5px] border-border pt-4" : undefined}
    >
      <div className="mb-2 flex items-center gap-2 px-1">
        <span
          aria-hidden
          className={cn("size-2 shrink-0 rounded-full", dotClassName)}
        />
        <h2 className="text-[13px] font-medium">{label}</h2>
        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[12px] tabular-nums text-muted-foreground">
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}

export async function PaneB({ filter = "ALL" }: PaneBProps) {
  const [projects, clients] = await Promise.all([
    getProjectsForPaneB(filter),
    getClients(),
  ]);
  const categoryFilter = getCategoryFilterValue(filter);
  const isDeliveredFilter = filter === "DELIVERED";

  const columns = PHASE_COLUMNS.map((column) => ({
    ...column,
    projects: projects.filter(column.match),
  }));

  const deliveredGroups = isDeliveredFilter
    ? groupDeliveredProjectsByMonth(projects)
    : null;

  return (
    <div className="flex h-full flex-col">
      <PaneBHeader
        projectCount={projects.length}
        categoryFilter={categoryFilter as CategoryFilterValue}
        clients={clients}
      />

      <div className="flex-1 overflow-y-auto p-3">
        {isDeliveredFilter && deliveredGroups ? (
          <PaneBDeliveredList
            recentGroups={deliveredGroups.recentGroups}
            olderGroups={deliveredGroups.olderGroups}
          />
        ) : (
          <div className="space-y-4">
            {columns.map((column, index) => (
              <PhaseSection
                key={column.key}
                label={column.label}
                dotClassName={PHASE_COLUMN_DOT_CLASSES[column.key]}
                count={column.projects.length}
                withDivider={index > 0}
              >
                {column.projects.length === 0 ? (
                  <p className="px-1 text-[12px] text-muted-foreground">なし</p>
                ) : (
                  column.projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                )}
              </PhaseSection>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
