import { PaneBHeader } from "@/components/dashboard/pane-b-header";
import { ProjectCard } from "@/components/dashboard/project-card";
import {
  getCategoryFilterValue,
  PHASE_COLUMNS,
  type CategoryFilterValue,
} from "@/lib/constants/project";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { getClients } from "@/lib/queries/clients";
import { getProjectsForPaneB } from "@/lib/queries/pane-b";

type PaneBProps = {
  category?: ProjectCategory;
  selectedProjectId?: string;
};

function PhaseColumn({
  label,
  count,
  children,
}: {
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-w-[140px] flex-1 flex-col">
      <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
        <h2 className="text-[11px] font-medium">{label}</h2>
        <span className="text-[10px] tabular-nums text-muted-foreground">
          {count}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}

export async function PaneB({ category, selectedProjectId }: PaneBProps) {
  const [projects, clients] = await Promise.all([
    getProjectsForPaneB(category),
    getClients(),
  ]);
  const categoryFilter = getCategoryFilterValue(category);

  const columns = PHASE_COLUMNS.map((column) => ({
    ...column,
    projects: projects.filter(column.match),
  }));

  return (
    <div className="flex h-full flex-col">
      <PaneBHeader
        projectCount={projects.length}
        categoryFilter={categoryFilter as CategoryFilterValue}
        clients={clients}
      />

      <div className="flex flex-1 gap-3 overflow-x-auto p-3">
        {columns.map((column) => (
          <PhaseColumn
            key={column.key}
            label={column.label}
            count={column.projects.length}
          >
            {column.projects.length === 0 ? (
              <p className="px-1 text-[10px] text-muted-foreground">なし</p>
            ) : (
              column.projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  selected={project.id === selectedProjectId}
                  categoryFilter={categoryFilter}
                />
              ))
            )}
          </PhaseColumn>
        ))}
      </div>
    </div>
  );
}
