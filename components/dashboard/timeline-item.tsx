import Link from "next/link";

import {
  formatShortDate,
  getRemainingDaysColorClass,
} from "@/lib/date";
import { buildProjectHref } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type TimelineItemProps = {
  id: string;
  title: string;
  dueDate: Date;
  remainingDays: number;
  selected: boolean;
  categoryFilter: string;
};

export function TimelineItem({
  id,
  title,
  dueDate,
  remainingDays,
  selected,
  categoryFilter,
}: TimelineItemProps) {
  return (
    <Link
      href={buildProjectHref(id, categoryFilter)}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "block rounded-md px-2 py-1.5 transition-colors hover:bg-muted/40",
        selected
          ? "border-2 border-violet-500 bg-violet-500/10"
          : "border border-border",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={cn(
            "shrink-0 text-[10px] font-medium tabular-nums",
            getRemainingDaysColorClass(remainingDays),
          )}
        >
          {remainingDays}日
        </span>
        <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
          {formatShortDate(dueDate)}
        </span>
      </div>
      <p className="mt-1 truncate text-[10px] leading-tight">{title}</p>
    </Link>
  );
}
