import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { PeriodMetricCards } from "@/features/analytics/components/period-metric-cards"
import { percentChange } from "@/features/analytics/lib/period-change"
import { FROSTED_CARD_SURFACE_CLASS } from "@/features/workspaces/lib/frosted-card"
import { useAdminPayoutAnalytics } from "../../api/payouts-hooks"
import {
  mapPayoutAnalyticsMetrics,
  mapPayoutTrend,
  mapTopEarners,
} from "../../lib/map-payout-analytics"
import { PayoutsTopEarnersCard } from "../charts/payouts-top-earners-card"
import { PayoutsTrendChart } from "../charts/payouts-trend-chart"

export function PayoutsAnalyticsTab() {
  const { data, isLoading, isError, refetch, isRefetching } =
    useAdminPayoutAnalytics()

  if (isLoading) return <PayoutsAnalyticsSkeleton />

  if (isError || !data) {
    return (
      <div
        className={cn(
          FROSTED_CARD_SURFACE_CLASS,
          "flex flex-col items-start gap-3 rounded-2xl p-6"
        )}
      >
        <p className="text-muted-foreground text-sm">
          Couldn't load payout analytics.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isRefetching}
          onClick={() => void refetch()}
        >
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <PayoutsTrendChart
          data={mapPayoutTrend(data)}
          changePercent={percentChange(
            data.paid_minor.current,
            data.paid_minor.previous
          )}
        />
        <PayoutsTopEarnersCard earners={mapTopEarners(data)} />
      </div>
      <PeriodMetricCards metrics={mapPayoutAnalyticsMetrics(data)} />
    </div>
  )
}

function PayoutsAnalyticsSkeleton() {
  const block = cn(FROSTED_CARD_SURFACE_CLASS, "animate-pulse rounded-2xl")
  return (
    <div
      className="space-y-6"
      role="status"
      aria-busy="true"
      aria-label="Loading analytics"
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className={cn(block, "h-[380px]")} />
        <div className={cn(block, "h-[380px]")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["avg", "on-time", "failure", "hold"].map((key) => (
          <div key={key} className={cn(block, "h-[132px]")} />
        ))}
      </div>
    </div>
  )
}
