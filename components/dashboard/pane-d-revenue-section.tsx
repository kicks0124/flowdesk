"use client";

import { useEffect, useState } from "react";

import { RecurringBreakdownModal } from "@/components/dashboard/recurring-breakdown-modal";
import type { RecurringContractItem } from "@/app/actions/recurring-contracts";
import { formatYen } from "@/lib/format";
import { cn } from "@/lib/utils";

type ClientOption = {
  id: string;
  name: string;
};

type PaneDRevenueSectionProps = {
  confirmedRevenue: number;
  recurringRevenue: number;
  monthlyTotal: number;
  salesForecast: number;
  recurringContracts: RecurringContractItem[];
  clients: ClientOption[];
};

function RevenueRow({
  label,
  amount,
  action,
  emphasized,
}: {
  label: string;
  amount: number;
  action?: React.ReactNode;
  emphasized?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        {action}
        <span
          className={cn(
            "text-[11px] tabular-nums",
            emphasized && "font-semibold",
          )}
        >
          {formatYen(amount)}
        </span>
      </div>
    </div>
  );
}

export function PaneDRevenueSection({
  confirmedRevenue: initialConfirmedRevenue,
  recurringRevenue: initialRecurringRevenue,
  monthlyTotal: initialMonthlyTotal,
  salesForecast,
  recurringContracts: initialContracts,
  clients,
}: PaneDRevenueSectionProps) {
  const [recurringRevenue, setRecurringRevenue] = useState(
    initialRecurringRevenue,
  );
  const [monthlyTotal, setMonthlyTotal] = useState(initialMonthlyTotal);
  const [contracts, setContracts] = useState(initialContracts);

  useEffect(() => {
    setRecurringRevenue(initialRecurringRevenue);
    setMonthlyTotal(initialMonthlyTotal);
    setContracts(initialContracts);
  }, [initialRecurringRevenue, initialMonthlyTotal, initialContracts]);

  const handleRecurringUpdate = (
    nextContracts: RecurringContractItem[],
    nextTotal: number,
  ) => {
    setContracts(nextContracts);
    setRecurringRevenue(nextTotal);
    setMonthlyTotal(initialConfirmedRevenue + nextTotal);
  };

  return (
    <section className="border-b-[0.5px] border-border p-3">
      <h2 className="text-[11px] font-medium">今月の売上</h2>
      <div className="mt-2 space-y-0.5">
        <RevenueRow label="確定売上" amount={initialConfirmedRevenue} />
        <RevenueRow
          label="ランニング収入"
          amount={recurringRevenue}
          action={
            <RecurringBreakdownModal
              contracts={contracts}
              total={recurringRevenue}
              clients={clients}
              confirmedRevenue={initialConfirmedRevenue}
              onUpdate={handleRecurringUpdate}
            />
          }
        />
        <RevenueRow label="今月合計" amount={monthlyTotal} emphasized />
        <div className="border-t-[0.5px] border-border pt-1">
          <RevenueRow label="売上見込み" amount={salesForecast} />
        </div>
      </div>
    </section>
  );
}
