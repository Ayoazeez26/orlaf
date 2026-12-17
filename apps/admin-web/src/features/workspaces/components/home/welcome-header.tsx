import type { AnalyticsRangeKey } from "@sable/contracts"
import { DateRangeSelect } from "../date-range-select"

interface WelcomeHeaderProps {
  /** Omit for homes that have no numbers for a period. */
  range?: AnalyticsRangeKey
  onRangeChange?: (range: AnalyticsRangeKey) => void
}

export function WelcomeHeader({ range, onRangeChange }: WelcomeHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
          Welcome, Admin
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          Monitor platform health and activity.
        </p>
      </div>
      {range && onRangeChange ? (
        <DateRangeSelect value={range} onChange={onRangeChange} />
      ) : null}
    </div>
  )
}
