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
import { formatNaira } from "@/features/payouts/lib/format-naira"
import type { MrrTrendPoint } from "../../types"
import { ChartCard } from "./chart-card"

interface MrrTrendChartProps {
  data: MrrTrendPoint[]
  /** Live MRR vs 30 days ago; null hides the badge. */
  changePercent: number | null
  /** First day with recorded history; shown when past months are missing. */
  historySince: string | null
  className?: string
}

export function MrrTrendChart({
  data,
  changePercent,
  historySince,
  className,
}: MrrTrendChartProps) {
  const trendPositive = (changePercent ?? 0) >= 0
  const TrendIcon = trendPositive ? ArrowUpRight : ArrowDownRight
  const missingMonths = data.some((point) => point.amount == null)

  return (
    <ChartCard
      title="MRR trend"
      subtitle={
        missingMonths
          ? historySince
            ? `Estimated month-end MRR · history since ${historySince}`
            : "Estimated MRR · history starts today"
          : "Estimated month-end MRR, last 6 months"
      }
      className={className}
      action={
        changePercent == null ? null : (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-xs",
              trendPositive
                ? "bg-emerald-500/10 text-emerald-600"
                : "bg-destructive/10 text-destructive"
            )}
            title="MRR now vs 30 days ago"
          >
            <TrendIcon className="size-3.5" aria-hidden />
            {trendPositive ? "+" : ""}
            {changePercent.toFixed(1)}% vs 30d ago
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
              formatter={(value) =>
                value == null ? "Not recorded" : formatNaira(Number(value))
              }
            />
            <Bar
              dataKey="amount"
              name="MRR"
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
