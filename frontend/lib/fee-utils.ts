export function feeToPercent(fee: number): string {
  return (fee / 10000).toFixed(2) + '%';
}

export function formatScore(score: number): string {
  if (score > 0) return `+${score}`;
  return String(score);
}

export type FlowMode = 'Crowded Flow' | 'Neutral' | 'Rebalancing Flow';

export function scoreToMode(score: number): FlowMode {
  if (score > 0) return 'Crowded Flow';
  if (score < 0) return 'Rebalancing Flow';
  return 'Neutral';
}

export function scoreToModeClass(score: number): string {
  if (score > 0) return '';
  if (score < 0) return 'rebalancing';
  return 'neutral';
}

export function scoreToValueClass(score: number): string {
  if (score > 0) return '';
  if (score < 0) return 'rebalancing';
  return 'neutral';
}

export function computeFee(score: number, sameDirection: boolean): number {
  const abs = Math.abs(score);
  if (abs === 0) return 3000;
  if (sameDirection) {
    if (abs === 1) return 5000;
    if (abs === 2) return 8000;
    return 10000;
  }
  if (abs === 1) return 2000;
  if (abs === 2) return 1000;
  return 500;
}

export function feeBreakdown(score: number, sameDirection: boolean): string {
  const fee = computeFee(score, sameDirection);
  if (fee === 3000) return 'base';
  const adj = fee - 3000;
  if (adj > 0) return `base 0.30% + adj ${feeToPercent(adj)}`;
  return `base 0.30% − disc ${feeToPercent(Math.abs(adj))}`;
}
