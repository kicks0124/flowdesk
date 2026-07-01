import { Suspense } from "react";

import { CategoryFilter } from "@/components/dashboard/category-filter";
import { ProjectCard } from "@/components/dashboard/project-card";
import {
  getCategoryFilterValue,
  PHASE_COLUMNS,
  type CategoryFilterValue,
} from "@/lib/constants/project";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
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
  const projects = await getProjectsForPaneB(category);
  const categoryFilter = getCategoryFilterValue(category);

  const columns = PHASE_COLUMNS.map((column) => ({
    ...column,
    projects: projects.filter(column.match),
  }));

  return (
    <div className="flex h-full flex-col">
      <header className="border-b-[0.5px] border-border pt-3">
        <div className="flex items-baseline justify-between px-3 pb-2">
          <h1 className="text-xs font-semibold">案件フェーズ</h1>
          <span className="text-[10px] text-muted-foreground">
            {projects.length}件
          </span>
        </div>
        <Suspense fallback={<div className="h-8 px-3 pb-3" />}>
          <CategoryFilter current={categoryFilter as CategoryFilterValue} />
        </Suspense>
      </header>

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
