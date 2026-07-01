"use client";

import { Suspense } from "react";

import { CategoryFilter } from "@/components/dashboard/category-filter";
import { NewProjectModal } from "@/components/dashboard/new-project-modal";
import type { CategoryFilterValue } from "@/lib/constants/project";

type ClientOption = {
  id: string;
  name: string;
};

type PaneBHeaderProps = {
  projectCount: number;
  categoryFilter: CategoryFilterValue;
  clients: ClientOption[];
};

export function PaneBHeader({
  projectCount,
  categoryFilter,
  clients,
}: PaneBHeaderProps) {
  return (
    <header className="border-b-[0.5px] border-border pt-3">
      <div className="flex items-center justify-between gap-2 px-3 pb-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <h1 className="text-xs font-semibold">案件フェーズ</h1>
          <span className="text-[10px] text-muted-foreground">
            {projectCount}件
          </span>
        </div>
        <NewProjectModal
          clients={clients}
          categoryFilter={categoryFilter}
        />
      </div>
      <Suspense fallback={<div className="h-8 px-3 pb-3" />}>
        <CategoryFilter current={categoryFilter} />
      </Suspense>
    </header>
  );
}
