import { cn } from "@workspace/ui/lib/utils"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ChartCard } from "@/features/analytics/components/charts/chart-card"
import {
  ANALYTICS_CHART_AXIS_LINE,
  ANALYTICS_CHART_MARGIN,
  ANALYTICS_CHART_TICK,
  ANALYTICS_CHART_Y_AXIS_WIDTH,
  ANALYTICS_SERIES_COLORS,
  ANALYTICS_TOOLTIP_CONTENT_STYLE,
} from "@/features/analytics/constants"
import { formatCountAxis } from "@/features/analytics/lib/period-change"
import type { CoinsSoldPoint } from "../../types"

interface CoinsSoldChartProps {
  data: CoinsSoldPoint[]
  /** Coins sold in the last 30 days vs the 30 before; null hides the badge. */
  changePercent: number | null
  className?: string
}

export function CoinsSoldChart({
  data,
  changePercent,
  className,
}: CoinsSoldChartProps) {
  const up = (changePercent ?? 0) >= 0
  const TrendIcon = up ? ArrowUpRight : ArrowDownRight

  return (
    <ChartCard
      title="Coins sold"
      subtitle="Coins bought per month, last 6 months"
      className={className}
      action={
        changePercent == null ? null : (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-xs",
              up
                ? "bg-emerald-500/10 text-emerald-600"
                : "bg-red-500/10 text-red-600"
            )}
            title="Coins sold in the last 30 days vs the 30 days before"
          >
            <TrendIcon className="size-3.5" aria-hidden />
            {up ? "+" : ""}
            {changePercent.toFixed(1)}% vs prior 30d
          </span>
        )
      }
    >
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={ANALYTICS_CHART_MARGIN}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              className="stroke-border"
            />
            <XAxis
              dataKey="month"
              axisLine={ANALYTICS_CHART_AXIS_LINE}
              tickLine={ANALYTICS_CHART_AXIS_LINE}
              tick={ANALYTICS_CHART_TICK}
            />
            <YAxis
              width={ANALYTICS_CHART_Y_AXIS_WIDTH}
              axisLine={ANALYTICS_CHART_AXIS_LINE}
              tickLine={ANALYTICS_CHART_AXIS_LINE}
              tick={{ ...ANALYTICS_CHART_TICK, fontSize: 11 }}
              tickFormatter={formatCountAxis}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={ANALYTICS_TOOLTIP_CONTENT_STYLE}
              formatter={(value) =>
                `${Number(value ?? 0).toLocaleString("en-US")} coins`
              }
            />
            <Bar
              dataKey="amount"
              name="Coins sold"
              fill={ANALYTICS_SERIES_COLORS.primary}
              fillOpacity={0.85}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
