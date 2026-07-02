export function formatYen(amount: number) {
  return `¥${amount.toLocaleString("ja-JP")}`;
}

export function getRevenueChangeVsLastMonthPercent(
  thisMonth: number,
  lastMonth: number,
) {
  if (lastMonth === 0) {
    return null;
  }

  return Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
}
