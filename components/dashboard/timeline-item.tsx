"use client";

import {
  formatShortDate,
  getTimelineUrgencyColorClass,
} from "@/lib/date";
import { TIMELINE_SELECTED_BORDER_CLASS, getTimelineStatusLabel } from "@/lib/timeline";
import { useSelectedProject } from "@/contexts/selected-project-context";
import type { ProjectPhase } from "@/lib/generated/prisma/enums";
import { cn } from "@/lib/utils";

type TimelineItemProps = {
  id: string;
  title: string;
  dueDate: Date | string;
  remainingDays: number;
  phase: ProjectPhase;
  archived: boolean;
};

function toDate(value: Date | string) {
  return typeof value === "string" ? new Date(value) : value;
}

export function TimelineItem({
  id,
  title,
  dueDate,
  remainingDays,
  phase,
  archived,
}: TimelineItemProps) {
  const { selectedProjectId, setSelectedProjectId } = useSelectedProject();
  const selected = id === selectedProjectId;
  const urgencyColorClass = getTimelineUrgencyColorClass(remainingDays);
  const statusLabel = getTimelineStatusLabel({
    phase,
    archived,
    remainingDays,
  });
  const isOverdue = remainingDays <= 0;

  return (
    <button
      type="button"
      onClick={() => setSelectedProjectId(id)}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/30",
        selected && TIMELINE_SELECTED_BORDER_CLASS,
      )}
    >
      <div
        className={cn(
          "flex w-7 shrink-0 flex-col items-center leading-none",
          urgencyColorClass,
        )}
      >
        <span className="text-[14px] font-semibold tabular-nums">
          {remainingDays}
        </span>
        <span className="mt-0.5 text-[10px] font-medium">days</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-medium leading-tight text-foreground">
          {title}
        </p>
        <p
          className={cn(
            "mt-0.5 truncate text-[12px] tabular-nums",
            urgencyColorClass,
          )}
        >
          {isOverdue && <span aria-hidden>△ </span>}
          {formatShortDate(toDate(dueDate))} {statusLabel}
        </p>
      </div>
    </button>
  );
}
