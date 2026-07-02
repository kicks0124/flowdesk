"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  createRecurringContract,
  deleteRecurringContract,
  type RecurringContractItem,
} from "@/app/actions/recurring-contracts";
import { Button } from "@/components/ui/button";
import { formatYen } from "@/lib/format";
import { cn } from "@/lib/utils";

type ClientOption = {
  id: string;
  name: string;
};

type RecurringBreakdownModalProps = {
  contracts: RecurringContractItem[];
  total: number;
  clients: ClientOption[];
  confirmedRevenue: number;
  onUpdate?: (contracts: RecurringContractItem[], total: number) => void;
};

const fieldClassName =
  "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus-visible:border-violet-500 focus-visible:ring-1 focus-visible:ring-violet-500/40";

const labelClassName = "mb-1 block text-[12px] text-muted-foreground";

export function RecurringBreakdownModal({
  contracts: initialContracts,
  total: initialTotal,
  clients,
  confirmedRevenue,
  onUpdate,
}: RecurringBreakdownModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [contracts, setContracts] = useState(initialContracts);
  const [total, setTotal] = useState(initialTotal);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [name, setName] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState("");

  useEffect(() => {
    setContracts(initialContracts);
    setTotal(initialTotal);
  }, [initialContracts, initialTotal]);

  useEffect(() => {
    if (open && clients.length > 0 && !clientId) {
      setClientId(clients[0].id);
    }
  }, [open, clients, clientId]);

  const resetForm = () => {
    setClientId(clients[0]?.id ?? "");
    setName("");
    setMonthlyAmount("");
    setError(null);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const applyResult = (
    result: Awaited<ReturnType<typeof createRecurringContract>>,
  ) => {
    if (!result.success) {
      setError(result.error);
      return;
    }

    setContracts(result.contracts);
    setTotal(result.total);
    setError(null);
    resetForm();
    onUpdate?.(result.contracts, result.total);
    router.refresh();
  };

  const handleDelete = (id: string) => {
    setError(null);
    setDeletingId(id);

    startTransition(async () => {
      const result = await deleteRecurringContract(id);
      setDeletingId(null);
      applyResult(result);
    });
  };

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await createRecurringContract({
        clientId,
        name,
        monthlyAmount: Number(monthlyAmount),
      });
      applyResult(result);
    });
  };

  const monthlyTotal = confirmedRevenue + total;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[12px] text-violet-400 underline-offset-2 hover:underline"
      >
        内訳を見る
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="閉じる"
            className="absolute inset-0 bg-black/60"
            onClick={handleClose}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="recurring-breakdown-title"
            className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col rounded-lg border border-border bg-card shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <h2
                  id="recurring-breakdown-title"
                  className="text-sm font-semibold"
                >
                  ランニング収入の内訳
                </h2>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  有効な契約の月額一覧
                </p>
              </div>
              <Button variant="ghost" size="icon-xs" onClick={handleClose}>
                ✕
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3">
              {contracts.length === 0 ? (
                <p className="py-2 text-[13px] text-muted-foreground">
                  有効な契約はありません
                </p>
              ) : (
                <ul className="space-y-2">
                  {contracts.map((contract) => (
                    <li
                      key={contract.id}
                      className="flex items-start gap-2 rounded-md border border-border px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] text-muted-foreground">
                          {contract.client.name}
                        </p>
                        <p className="mt-0.5 truncate text-[13px] font-medium">
                          {contract.name}
                        </p>
                        <p className="mt-1 text-[13px] font-medium tabular-nums">
                          {formatYen(contract.monthlyAmount)}/月
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={isPending}
                        onClick={() => handleDelete(contract.id)}
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`${contract.name}を削除`}
                      >
                        <Trash2
                          className={cn(
                            "size-3.5",
                            deletingId === contract.id && "opacity-50",
                          )}
                        />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAdd} className="mt-4 space-y-2 border-t border-border pt-4">
                <p className="text-[13px] font-medium">新規追加</p>
                {clients.length === 0 ? (
                  <p className="text-[12px] text-muted-foreground">
                    クライアントが登録されていません
                  </p>
                ) : (
                  <>
                    <div>
                      <label className={labelClassName} htmlFor="recurring-client">
                        クライアント
                      </label>
                      <select
                        id="recurring-client"
                        required
                        value={clientId}
                        onChange={(event) => setClientId(event.target.value)}
                        className={fieldClassName}
                        disabled={isPending}
                      >
                        {clients.map((client) => (
                          <option key={client.id} value={client.id}>
                            {client.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClassName} htmlFor="recurring-name">
                        内容
                      </label>
                      <input
                        id="recurring-name"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={fieldClassName}
                        placeholder="例: サイト保守・更新"
                        disabled={isPending}
                      />
                    </div>
                    <div>
                      <label
                        className={labelClassName}
                        htmlFor="recurring-amount"
                      >
                        月額
                      </label>
                      <input
                        id="recurring-amount"
                        type="number"
                        min={1}
                        required
                        value={monthlyAmount}
                        onChange={(event) => setMonthlyAmount(event.target.value)}
                        className={fieldClassName}
                        placeholder="15000"
                        disabled={isPending}
                      />
                    </div>
                    <Button
                      type="submit"
                      size="sm"
                      className="w-full"
                      disabled={isPending || clients.length === 0}
                    >
                      {isPending ? "追加中..." : "追加する"}
                    </Button>
                  </>
                )}
                {error && (
                  <p className="text-[13px] text-destructive">{error}</p>
                )}
              </form>
            </div>

            <div className="border-t border-border px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-muted-foreground">
                  ランニング月額合計
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatYen(total)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-[12px] text-muted-foreground">
                  今月合計（確定＋ランニング）
                </span>
                <span className="text-[13px] font-medium tabular-nums">
                  {formatYen(monthlyTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
