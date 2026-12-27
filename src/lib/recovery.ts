export function findRecoveredLabel(
  expected: string,
  visible: string[],
): string | null {
  const candidates = visible.filter((label) => /update/i.test(label));
  return (
    candidates.find(
      (label) => label.toLowerCase() !== expected.toLowerCase(),
    ) ??
    candidates[0] ??
    null
  );
}

export function progressPercent(step: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(step, total) / total) * 100);
}
