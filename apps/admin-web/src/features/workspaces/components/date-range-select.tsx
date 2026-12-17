import type { AnalyticsRangeKey } from "@sable/contracts"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { DATE_RANGE_SELECT_TRIGGER_HEADER_CLASS } from "@/features/analytics/constants"

export const DATE_RANGE_OPTIONS: Array<{
  value: AnalyticsRangeKey
  label: string
}> = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
]

export const DEFAULT_DATE_RANGE: AnalyticsRangeKey = "30d"

/** "7 days", "30 days", "90 days" — for labels like "New in the last 7 days". */
export function rangeDaysLabel(range: AnalyticsRangeKey) {
  return `${range.replace("d", "")} days`
}

/** Short form for card labels: "(7d)", "(30d)", "(90d)". */
export function rangeShortLabel(range: AnalyticsRangeKey) {
  return `(${range})`
}

interface DateRangeSelectProps {
  value: AnalyticsRangeKey
  onChange: (range: AnalyticsRangeKey) => void
}

/** Admin page-header filter: Last 7 / 30 / 90 days. */
export function DateRangeSelect({ value, onChange }: DateRangeSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(next as AnalyticsRangeKey)}
    >
      <SelectTrigger
        size="sm"
        aria-label="Date range"
        className={DATE_RANGE_SELECT_TRIGGER_HEADER_CLASS}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {DATE_RANGE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
