"use client";

import { CATEGORY_LABELS } from "@/lib/constants/project";
import {
  badgeBaseClassName,
  CATEGORY_BADGE_CLASSES,
} from "@/lib/constants/project-colors";
import { useSelectedProject } from "@/contexts/selected-project-context";
import {
  formatShortDate,
  getDueDateColorClass,
  getRemainingDays,
  isOverdue,
} from "@/lib/date";
import type { ProjectCategory } from "@/lib/generated/prisma/enums";
import { cn } from "@/lib/utils";

type ProjectCardProject = {
  id: string;
  title: string;
  dueDate: Date | string;
  archived: boolean;
  category: ProjectCategory;
  client: { name: string };
};

type ProjectCardProps = {
  project: ProjectCardProject;
};

function toDate(value: Date | string) {
  return typeof value === "string" ? new Date(value) : value;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { selectedProjectId, setSelectedProjectId } = useSelectedProject();
  const dueDate = toDate(project.dueDate);
  const selected = project.id === selectedProjectId;
  const overdue = !project.archived && isOverdue(dueDate);
  const remainingDays = getRemainingDays(dueDate);

  return (
    <button
      type="button"
      onClick={() => setSelectedProjectId(project.id)}
      className={cn(
        "block w-full rounded-md border border-border bg-card px-2.5 py-2 text-left transition-colors hover:bg-muted/40",
        selected && "border-violet-500 ring-2 ring-violet-500/60",
      )}
    >
      <p className="truncate text-[14px] font-medium leading-tight">
        {project.title}
      </p>
      <p className="mt-1 truncate text-[12px] text-muted-foreground">
        {project.client.name}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span
          className={cn(
            badgeBaseClassName,
            CATEGORY_BADGE_CLASSES[project.category],
          )}
        >
          {CATEGORY_LABELS[project.category]}
        </span>
        <span
          className={cn(
            "shrink-0 text-[12px] tabular-nums",
            overdue
              ? "font-medium text-red-500"
              : getDueDateColorClass(remainingDays),
          )}
        >
          {formatShortDate(dueDate)}
        </span>
      </div>
    </button>
  );
}
