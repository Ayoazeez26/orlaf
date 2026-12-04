import { Button } from "@workspace/ui/components/button"
import { PeriodMetricCards } from "@/features/analytics/components/period-metric-cards"
import { useAdminSubscriptionStats } from "../../api/subscriptions-hooks"
import { MrrTrendChart } from "../charts/mrr-trend-chart"
import { PlanMixCard } from "../charts/plan-mix-card"

export function SubscriptionsAnalyticsTab() {
  const { data, isLoading, isError, refetch, isRefetching } =
    useAdminSubscriptionStats()

  if (isLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center text-muted-foreground text-sm">
        Loading analytics…
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-muted-foreground text-sm">
        Couldn't load subscription analytics.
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
        <MrrTrendChart
          data={data.mrrTrend.data}
          changePercent={data.mrrTrend.changePercent}
          historySince={data.mrrTrend.historySince}
        />
        <PlanMixCard items={data.planMix} />
      </div>
      <PeriodMetricCards metrics={data.metrics} />
    </div>
  )
}
