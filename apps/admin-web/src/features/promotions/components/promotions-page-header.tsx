import type { AnalyticsRangeKey } from "@sable/contracts"
import { Button } from "@workspace/ui/components/button"
import { Plus } from "lucide-react"
import { DateRangeSelect } from "@/features/workspaces/components/date-range-select"

interface PromotionsPageHeaderProps {
  range: AnalyticsRangeKey
  onRangeChange: (range: AnalyticsRangeKey) => void
  onNewCampaign?: () => void
}

export function PromotionsPageHeader({
  range,
  onRangeChange,
  onNewCampaign,
}: PromotionsPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight sm:text-3xl">
          Promotions
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          Review and moderate platform content.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <DateRangeSelect value={range} onChange={onRangeChange} />
        <Button type="button" className="gap-2" onClick={onNewCampaign}>
          <Plus className="size-4" aria-hidden />
          New campaign
        </Button>
      </div>
    </div>
  )
}
