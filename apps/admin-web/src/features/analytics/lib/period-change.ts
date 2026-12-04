/** A metric card's figure with its change vs the previous period. */
export interface PeriodMetric {
  label: string
  value: string
  /** Change vs the previous period; null when there's nothing to compare with. */
  change: { value: number; unit: "percent" | "points" } | null
  /** Whether an increase is good (e.g. on-time rate) or bad (e.g. refund rate). */
  increaseIsGood: boolean
  /** What the figure covers, shown under the change. */
  caption: string
}

/** Percent change, or null when either value is missing or the base is zero. */
export function percentChange(
  current: number | null | undefined,
  previous: number | null | undefined
): number | null {
  if (current == null || previous == null || previous === 0) return null
  return ((current - previous) / previous) * 100
}

/** Change between two rates (0–1) in percentage points. */
export function pointsChange(
  current: number | null | undefined,
  previous: number | null | undefined
): number | null {
  if (current == null || previous == null) return null
  return (current - previous) * 100
}

export function percentDelta(
  current: number | null | undefined,
  previous: number | null | undefined
): PeriodMetric["change"] {
  const value = percentChange(current, previous)
  return value == null ? null : { value, unit: "percent" }
}

export function pointsDelta(
  current: number | null | undefined,
  previous: number | null | undefined
): PeriodMetric["change"] {
  const value = pointsChange(current, previous)
  return value == null ? null : { value, unit: "points" }
}

/** A 0–1 rate as "12.3%", or "—" when unknown. */
export function formatRate(rate: number | null | undefined): string {
  return rate == null ? "—" : `${(rate * 100).toFixed(1)}%`
}

/** Compact naira for chart axes: ₦1.2M, ₦850K, ₦400. */
export function formatNairaAxis(value: number): string {
  if (value >= 1_000_000) return `₦${+(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `₦${+(value / 1_000).toFixed(1)}K`
  return `₦${value}`
}

/** Compact count for chart axes: 1.2M, 850K, 400. */
export function formatCountAxis(value: number): string {
  if (value >= 1_000_000) return `${+(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${+(value / 1_000).toFixed(1)}K`
  return String(value)
}
