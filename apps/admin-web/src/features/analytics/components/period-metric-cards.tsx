import { Card, CardContent } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { FROSTED_CARD_SURFACE_CLASS } from "@/features/workspaces/lib/frosted-card"
import type { PeriodMetric } from "../lib/period-change"

interface PeriodMetricCardsProps {
  metrics: PeriodMetric[]
}

function formatChange(change: NonNullable<PeriodMetric["change"]>) {
  const sign = change.value >= 0 ? "+" : ""
  return change.unit === "points"
    ? `${sign}${change.value.toFixed(1)} pts`
    : `${sign}${change.value.toFixed(1)}%`
}

/** Four metric cards, each with its change vs the previous 30 days. */
export function PeriodMetricCards({ metrics }: PeriodMetricCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const { change } = metric
        const increased = (change?.value ?? 0) >= 0
        const positive = metric.increaseIsGood ? increased : !increased
        const TrendIcon = increased ? ArrowUpRight : ArrowDownRight
        const trendColor =
          change && Math.abs(change.value) < 0.05
            ? "text-muted-foreground"
            : positive
              ? "text-trend-positive"
              : "text-trend-negative"

        return (
          <Card
            key={metric.label}
            className={cn(FROSTED_CARD_SURFACE_CLASS, "py-5")}
          >
            <CardContent className="space-y-2 p-0 px-5">
              <p className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                {metric.label}
              </p>
              <p className="font-bold text-2xl text-foreground tracking-tight">
                {metric.value}
              </p>
              {change ? (
                <p className="flex items-center gap-1 text-sm">
                  <TrendIcon
                    className={cn("size-4 shrink-0", trendColor)}
                    aria-hidden
                  />
                  <span className={cn("font-medium", trendColor)}>
                    {formatChange(change)}
                  </span>
                  <span className="text-muted-foreground">vs prior 30d</span>
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No prior period to compare
                </p>
              )}
              <p className="text-muted-foreground text-xs">{metric.caption}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
