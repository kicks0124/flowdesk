"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  CATEGORY_FILTERS,
  type CategoryFilterValue,
} from "@/lib/constants/project";
import { cn } from "@/lib/utils";

type CategoryFilterProps = {
  current: CategoryFilterValue;
};

export function CategoryFilter({ current }: CategoryFilterProps) {
  const searchParams = useSearchParams();

  return (
    <div className="flex flex-wrap gap-1 px-3 pb-3">
      {CATEGORY_FILTERS.map((filter) => {
        const params = new URLSearchParams(searchParams.toString());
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
            className={cn(
              "rounded-full px-2.5 py-1 text-[10px] transition-colors",
              isActive
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            {filter.label}
          </Link>
        );
      })}
    </div>
  );
}
