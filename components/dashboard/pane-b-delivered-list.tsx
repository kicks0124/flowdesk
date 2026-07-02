"use client";

import { useState } from "react";

import { ProjectCard } from "@/components/dashboard/project-card";
import type { DeliveredMonthGroup } from "@/lib/delivered-projects";
import { cn } from "@/lib/utils";

type PaneBDeliveredListProps = {
  recentGroups: DeliveredMonthGroup[];
  olderGroups: DeliveredMonthGroup[];
};

function DeliveredMonthSection({
  label,
  count,
  children,
  withDivider,
}: {
  label: string;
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
          className="size-2 shrink-0 rounded-full bg-emerald-500"
        />
        <h2 className="text-[13px] font-medium">
          {label}
          <span className="text-muted-foreground">（{count}件）</span>
        </h2>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}

export function PaneBDeliveredList({
  recentGroups,
  olderGroups,
}: PaneBDeliveredListProps) {
  const [showOlder, setShowOlder] = useState(false);
  const visibleGroups = showOlder
    ? [...recentGroups, ...olderGroups]
    : recentGroups;

  if (recentGroups.length === 0 && olderGroups.length === 0) {
    return (
      <p className="px-1 text-[12px] text-muted-foreground">
        納品済みの案件はありません
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {visibleGroups.map((group, index) => (
        <DeliveredMonthSection
          key={group.monthKey}
          label={group.label}
          count={group.projects.length}
          withDivider={index > 0}
        >
          {group.projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </DeliveredMonthSection>
      ))}

      {!showOlder && olderGroups.length > 0 && (
        <button
          type="button"
          onClick={() => setShowOlder(true)}
          className={cn(
            "w-full rounded-md border border-border px-3 py-2 text-[12px] text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground",
            recentGroups.length > 0 && "mt-1",
          )}
        >
          過去の案件を見る
        </button>
      )}
    </div>
  );
}
