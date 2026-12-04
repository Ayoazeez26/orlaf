import type { AdminPayoutAnalytics } from "@sable/contracts"
import {
  formatRate,
  type PeriodMetric,
  percentDelta,
  pointsDelta,
} from "@/features/analytics/lib/period-change"
import type { PayoutTrendPoint, TopEarner } from "../types"
import { formatNaira } from "./format-naira"

const minorToNaira = (minor: number) => Math.round(minor / 100)

export function mapPayoutTrend(
  analytics: AdminPayoutAnalytics
): PayoutTrendPoint[] {
  return analytics.trend.map((point) => {
    const [year, month] = point.month.split("-").map(Number)
    return {
      month: new Date(
        Date.UTC(year ?? 1970, (month ?? 1) - 1, 1)
      ).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      amount: minorToNaira(point.paid_minor),
    }
  })
}

export function mapTopEarners(analytics: AdminPayoutAnalytics): TopEarner[] {
  const top = analytics.top_earners[0]?.earned_minor ?? 0
  return analytics.top_earners.map((earner) => ({
    name: earner.name,
    amount: minorToNaira(earner.earned_minor),
    percent: top > 0 ? Math.round((earner.earned_minor / top) * 100) : 0,
  }))
}

export function mapPayoutAnalyticsMetrics(
  analytics: AdminPayoutAnalytics
): PeriodMetric[] {
  const avg = analytics.avg_payout_minor
  const onTime = analytics.on_time_rate
  const failure = analytics.failure_rate
  const hold = analytics.hold_balance_minor

  return [
    {
      label: "Avg payout",
      value: avg.current == null ? "—" : formatNaira(minorToNaira(avg.current)),
      change: percentDelta(avg.current, avg.previous),
      increaseIsGood: true,
      caption: "Paid in the last 30 days",
    },
    {
      label: "On-time rate",
      value: formatRate(onTime.current),
      change: pointsDelta(onTime.current, onTime.previous),
      increaseIsGood: true,
      caption: "Paid by the scheduled day",
    },
    {
      label: "Failure rate",
      value: formatRate(failure.current),
      change: pointsDelta(failure.current, failure.previous),
      increaseIsGood: false,
      caption: "Failed or rejected, last 30 days",
    },
    {
      label: "Hold-over balance",
      value: formatNaira(minorToNaira(hold.current ?? 0)),
      change: percentDelta(hold.current, hold.previous),
      increaseIsGood: false,
      caption: "Earnings still in the hold period",
    },
  ]
}
