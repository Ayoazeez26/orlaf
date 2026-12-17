import type { AnalyticsRangeKey } from "@sable/contracts"
import { DateRangeSelect } from "@/features/workspaces/components/date-range-select"

interface StreamersPageHeaderProps {
  range: AnalyticsRangeKey
  onRangeChange: (range: AnalyticsRangeKey) => void
}

export function StreamersPageHeader({
  range,
  onRangeChange,
}: StreamersPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
          Streamers
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          All Sable TV streamers — viewers consuming content across plans and
          regions.
        </p>
      </div>
      <DateRangeSelect value={range} onChange={onRangeChange} />
    </div>
  )
}
