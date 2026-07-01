"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { cn } from "@/lib/utils";

type InlineEditableTextProps = {
  value: string;
  onSave: (value: string) => Promise<{ success: boolean; error?: string }>;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  displayAs?: "heading" | "body";
};

export function InlineEditableText({
  value,
  onSave,
  multiline = false,
  className,
  inputClassName,
  placeholder = "クリックして編集",
  displayAs = "body",
}: InlineEditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const cancel = () => {
    setDraft(value);
    setError(null);
    setEditing(false);
  };

  const save = () => {
    if (draft === value) {
      setEditing(false);
      return;
    }

    startTransition(async () => {
      const result = await onSave(draft);
      if (!result.success) {
        setError(result.error ?? "更新に失敗しました");
        return;
      }

      setError(null);
      setEditing(false);
    });
  };

  if (editing) {
    const sharedProps = {
      ref: inputRef as React.RefObject<HTMLInputElement & HTMLTextAreaElement>,
      value: draft,
      disabled: isPending,
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => setDraft(event.target.value),
      onBlur: save,
      onKeyDown: (
        event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        if (event.key === "Escape") {
          event.preventDefault();
          cancel();
        }
        if (!multiline && event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      },
      className: cn(
        "w-full rounded-md border border-violet-500/50 bg-background px-2 py-1 outline-none ring-1 ring-violet-500/30",
        displayAs === "heading" ? "text-sm font-semibold" : "text-[11px]",
        inputClassName,
      ),
    };

    if (multiline) {
      return (
        <div>
          <textarea {...sharedProps} rows={4} />
          {error && (
            <p className="mt-1 text-[10px] text-destructive">{error}</p>
          )}
        </div>
      );
    }

    return (
      <div>
        <input {...sharedProps} />
        {error && <p className="mt-1 text-[10px] text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={cn(
        "w-full rounded px-1 py-0.5 text-left transition-colors hover:bg-muted/40",
        displayAs === "heading" ? "text-sm font-semibold" : "text-[11px]",
        !value && "text-muted-foreground",
        className,
      )}
    >
      {value || placeholder}
    </button>
  );
}
