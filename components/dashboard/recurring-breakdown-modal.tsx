"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { formatYen } from "@/lib/format";

type RecurringContractItem = {
  id: string;
  name: string;
  monthlyAmount: number;
  client: { name: string };
};

type RecurringBreakdownModalProps = {
  contracts: RecurringContractItem[];
  total: number;
};

export function RecurringBreakdownModal({
  contracts,
  total,
}: RecurringBreakdownModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[10px] text-violet-400 underline-offset-2 hover:underline"
      >
        内訳を見る
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="閉じる"
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="recurring-breakdown-title"
            className="relative z-10 w-full max-w-sm rounded-lg border border-border bg-card p-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="recurring-breakdown-title"
                  className="text-sm font-semibold"
                >
                  ランニング収入の内訳
                </h2>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  月額合計 {formatYen(total)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setOpen(false)}
              >
                ✕
              </Button>
            </div>

            {contracts.length === 0 ? (
              <p className="mt-4 text-[11px] text-muted-foreground">
                有効な契約はありません
              </p>
            ) : (
              <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {contracts.map((contract) => (
                  <li
                    key={contract.id}
                    className="rounded-md border border-border px-3 py-2"
                  >
                    <p className="truncate text-[11px] font-medium">
                      {contract.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      {contract.client.name}
                    </p>
                    <p className="mt-1 text-[11px] font-medium tabular-nums">
                      {formatYen(contract.monthlyAmount)}/月
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
