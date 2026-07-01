import Link from "next/link";

import { CATEGORY_LABELS } from "@/lib/constants/project";
import { formatShortDate, isOverdue } from "@/lib/date";
import { buildProjectHref } from "@/lib/navigation";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { cn } from "@/lib/utils";

type ProjectCardProject = {
  id: string;
  title: string;
  dueDate: Date;
  archived: boolean;
  category: ProjectCategory;
  client: { name: string };
};

type ProjectCardProps = {
  project: ProjectCardProject;
  selected: boolean;
  categoryFilter: string;
};

export function ProjectCard({
  project,
  selected,
  categoryFilter,
}: ProjectCardProps) {
  const overdue = !project.archived && isOverdue(project.dueDate);

  return (
    <Link
      href={buildProjectHref(project.id, categoryFilter)}
      className={cn(
        "block rounded-md border border-border bg-card px-2.5 py-2 transition-colors hover:bg-muted/40",
        selected && "border-violet-500 ring-2 ring-violet-500/60",
      )}
    >
      <p className="truncate text-[11px] font-medium leading-tight">
        {project.title}
      </p>
      <p className="mt-1 truncate text-[10px] text-muted-foreground">
        {project.client.name}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground">
          {CATEGORY_LABELS[project.category]}
        </span>
        <span
          className={cn(
            "shrink-0 text-[10px] tabular-nums",
            overdue ? "font-medium text-destructive" : "text-muted-foreground",
          )}
        >
          {formatShortDate(project.dueDate)}
        </span>
      </div>
    </Link>
  );
}
