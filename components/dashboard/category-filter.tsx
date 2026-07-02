"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  CATEGORY_FILTERS,
  type CategoryFilterValue,
} from "@/lib/constants/project";
import {
  CATEGORY_CHIP_CLASSES,
  CATEGORY_FILTER_ALL_CLASS,
  DELIVERED_FILTER_ACTIVE_CLASS,
  DELIVERED_FILTER_DEFAULT_CLASS,
  DELIVERED_FILTER_HOVER_CLASS,
  categoryFilterChipBaseClassName,
} from "@/lib/constants/project-colors";
import { ProjectCategory } from "@/lib/generated/prisma/enums";
import { useSelectedProject } from "@/contexts/selected-project-context";
import { cn } from "@/lib/utils";

type CategoryFilterProps = {
  current: CategoryFilterValue;
};

function getFilterChipClass(value: CategoryFilterValue) {
  if (value === "ALL") {
    return CATEGORY_FILTER_ALL_CLASS;
  }

  if (value === "DELIVERED") {
    return DELIVERED_FILTER_DEFAULT_CLASS;
  }

  return CATEGORY_CHIP_CLASSES[value as ProjectCategory];
}

export function CategoryFilter({ current }: CategoryFilterProps) {
  const searchParams = useSearchParams();
  const { setSelectedProjectId } = useSelectedProject();

  return (
    <div className="flex flex-wrap gap-1.5 px-3 pb-3">
      {CATEGORY_FILTERS.map((filter) => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("project");
        if (filter.value === "ALL") {
          params.delete("category");
        } else {
          params.set("category", filter.value);
        }

        const href = params.toString() ? `?${params.toString()}` : "?";
        const isActive = current === filter.value;

        return (
          <Link
            key={filter.value}
            href={href}
            onClick={() => setSelectedProjectId(null)}
            className={cn(
              categoryFilterChipBaseClassName,
              filter.value === "DELIVERED"
                ? cn(
                    DELIVERED_FILTER_DEFAULT_CLASS,
                    isActive
                      ? cn(
                          DELIVERED_FILTER_ACTIVE_CLASS,
                          "font-medium ring-2 ring-[#1D9E75]/20",
                        )
                      : cn(
                          DELIVERED_FILTER_HOVER_CLASS,
                          "opacity-80 hover:opacity-100",
                        ),
                  )
                : cn(
                    getFilterChipClass(filter.value),
                    isActive && filter.value === "ALL" && "text-foreground",
                    isActive
                      ? "font-medium ring-2 ring-current/20"
                      : "opacity-80 hover:opacity-100",
                  ),
            )}
          >
            {filter.label}
          </Link>
        );
      })}
    </div>
  );
}
