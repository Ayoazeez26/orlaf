import type { AdminEconomyStats } from "@sable/contracts"
import {
  formatRate,
  type PeriodMetric,
  percentDelta,
  pointsDelta,
} from "@/features/analytics/lib/period-change"
import type { CoinsSoldPoint } from "../types"

const ratio = (part: number, whole: number) => (whole > 0 ? part / whole : null)

export function mapCoinsSold(stats: AdminEconomyStats): CoinsSoldPoint[] {
  return stats.coins_sold_by_month.map((point) => ({
    month: point.month,
    amount: point.coins,
  }))
}

export function mapCoinAnalyticsMetrics(
  stats: AdminEconomyStats
): PeriodMetric[] {
  const previous = stats.previous_30d

  const avgPerBuyer = ratio(stats.coins_sold_30d, stats.buyers_30d)
  const avgPerBuyerPrev = ratio(previous.coins_sold, previous.buyers)
  const refundRate = ratio(stats.refunds_30d, stats.purchases_30d)
  const refundRatePrev = ratio(previous.refunds, previous.purchases)
  const sinkRatio = ratio(stats.coins_spent_30d, stats.coins_sold_30d)
  const sinkRatioPrev = ratio(previous.coins_spent, previous.coins_sold)

  return [
    {
      label: "Avg coins / buyer",
      value:
        avgPerBuyer == null
          ? "—"
          : Math.round(avgPerBuyer).toLocaleString("en-US"),
      change: percentDelta(avgPerBuyer, avgPerBuyerPrev),
      increaseIsGood: true,
      caption: `${stats.buyers_30d.toLocaleString("en-US")} buyers in the last 30 days`,
    },
    {
      label: "Purchases (30d)",
      value: stats.purchases_30d.toLocaleString("en-US"),
      change: percentDelta(stats.purchases_30d, previous.purchases),
      increaseIsGood: true,
      caption: "Coin bundle purchases",
    },
    {
      label: "Refund rate",
      value: formatRate(refundRate),
      change: pointsDelta(refundRate, refundRatePrev),
      increaseIsGood: false,
      caption: "Refunds per purchase",
    },
    {
      label: "Coin sink ratio",
      value: sinkRatio == null ? "—" : `${Math.round(sinkRatio * 100)}%`,
      change: pointsDelta(sinkRatio, sinkRatioPrev),
      increaseIsGood: true,
      caption: "Coins spent per coin sold",
    },
  ]
}
