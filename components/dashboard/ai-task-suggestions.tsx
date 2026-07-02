"use client";

import { useState, useTransition } from "react";

import { addAiSuggestedTasks } from "@/app/actions/ai-tasks";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AiTaskSuggestionsProps = {
  projectId: string;
  tasks: string[];
  onAdded: (
    tasks: Array<{
      id: string;
      title: string;
      isDone: boolean;
      dueDate: null;
    }>,
  ) => void;
  onDismiss: () => void;
};

export function AiTaskSuggestions({
  projectId,
  tasks,
  onAdded,
  onDismiss,
}: AiTaskSuggestionsProps) {
  const [isPending, startTransition] = useTransition();
  const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(
    () => new Set(tasks.map((_, index) => index)),
  );
  const [error, setError] = useState<string | null>(null);

  const toggleTask = (index: number) => {
    setSelectedIndexes((current) => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleAddSelected = () => {
    const selectedTitles = tasks.filter((_, index) => selectedIndexes.has(index));

    if (selectedTitles.length === 0) {
      setError("追加するタスクを選択してください");
      return;
    }

    setError(null);

    startTransition(async () => {
      const result = await addAiSuggestedTasks(projectId, selectedTitles);

      if (!result.success) {
        setError(result.error);
        return;
      }

      onAdded(result.tasks);
      onDismiss();
    });
  };

  return (
    <div className="mt-3 rounded-md border border-violet-500/30 bg-violet-500/5 p-3">
      <h3 className="text-[13px] font-medium text-foreground">
        AIが提案するタスク ✨
      </h3>
      <ul className="mt-2 space-y-1.5">
        {tasks.map((task, index) => {
          const selected = selectedIndexes.has(index);

          return (
            <li key={`${task}-${index}`} className="flex items-start gap-2">
              <button
                type="button"
                role="checkbox"
                aria-checked={selected}
                aria-label={`${task}を追加対象にする`}
                disabled={isPending}
                onClick={() => toggleTask(index)}
                className={cn(
                  "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-sm border transition-colors",
                  selected
                    ? "border-violet-500/50 bg-violet-500/20 text-violet-400"
                    : "border-muted-foreground/40 hover:border-violet-500/40",
                  isPending && "cursor-wait opacity-70",
                )}
              >
                {selected && (
                  <span className="text-[10px] leading-none">✓</span>
                )}
              </button>
              <p className="text-[13px] leading-tight">{task}</p>
            </li>
          );
        })}
      </ul>
      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
      <Button
        type="button"
        size="sm"
        className="mt-3 text-[12px]"
        disabled={isPending}
        onClick={handleAddSelected}
      >
        {isPending ? "追加中..." : "選択したタスクを追加"}
      </Button>
    </div>
  );
}
