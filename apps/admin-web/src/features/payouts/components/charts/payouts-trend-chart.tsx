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
import {
  ANALYTICS_CHART_AXIS_LINE,
  ANALYTICS_CHART_MARGIN,
  ANALYTICS_CHART_TICK,
  ANALYTICS_CHART_Y_AXIS_WIDTH,
  ANALYTICS_SERIES_COLORS,
  ANALYTICS_TOOLTIP_CONTENT_STYLE,
} from "@/features/analytics/constants"
import { formatNairaAxis } from "@/features/analytics/lib/period-change"
import { formatNaira } from "../../lib/format-naira"
import type { PayoutTrendPoint } from "../../types"
import { ChartCard } from "./chart-card"

interface PayoutsTrendChartProps {
  data: PayoutTrendPoint[]
  /** Paid in the last 30 days vs the 30 before; null hides the badge. */
  changePercent: number | null
  className?: string
}

export function PayoutsTrendChart({
  data,
  changePercent,
  className,
}: PayoutsTrendChartProps) {
  const up = (changePercent ?? 0) >= 0
  const TrendIcon = up ? ArrowUpRight : ArrowDownRight

  return (
    <ChartCard
      title="Payouts trend"
      subtitle="Paid per month, last 6 months"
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
            title="Paid in the last 30 days vs the 30 days before"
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
              tickFormatter={formatNairaAxis}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={ANALYTICS_TOOLTIP_CONTENT_STYLE}
              formatter={(value) => formatNaira(Number(value ?? 0))}
            />
            <Bar
              dataKey="amount"
              name="Payouts"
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
