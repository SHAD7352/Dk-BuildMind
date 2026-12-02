export function formatPercent(value: number, decimals = 1): string {
  const clamped = Number.isFinite(value) ? value : 0;
  return `${clamped.toFixed(decimals)}%`;
}

export function formatIndex(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toFixed(2);
}
