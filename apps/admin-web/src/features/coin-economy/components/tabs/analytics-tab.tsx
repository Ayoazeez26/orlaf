import { Button } from "@workspace/ui/components/button"
import { PeriodMetricCards } from "@/features/analytics/components/period-metric-cards"
import { percentChange } from "@/features/analytics/lib/period-change"
import { useAdminEconomyStats } from "../../api/coin-economy-hooks"
import {
  mapCoinAnalyticsMetrics,
  mapCoinsSold,
} from "../../lib/map-coin-analytics"
import { CoinsSoldChart } from "../charts/coins-sold-chart"
import { TopSpendCategoriesCard } from "../charts/top-spend-categories-card"

export function AnalyticsTab() {
  const {
    data: stats,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useAdminEconomyStats()

  if (isLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center text-muted-foreground text-sm">
        Loading analytics…
      </div>
    )
  }

  if (isError || !stats) {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-muted-foreground text-sm">
        Couldn't load coin analytics.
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
        <CoinsSoldChart
          data={mapCoinsSold(stats)}
          changePercent={percentChange(
            stats.coins_sold_30d,
            stats.previous_30d.coins_sold
          )}
        />
        <TopSpendCategoriesCard categories={stats.spend_categories} />
      </div>
      <PeriodMetricCards metrics={mapCoinAnalyticsMetrics(stats)} />
    </div>
  )
}
