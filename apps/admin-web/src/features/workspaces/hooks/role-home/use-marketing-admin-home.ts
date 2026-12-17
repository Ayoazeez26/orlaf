import type {
  AdminPromotionCampaign,
  AnalyticsRangeKey,
  PromotionPlacement,
} from "@sable/contracts"
import { Clock, Megaphone, PauseCircle, TrendingUp, Wallet } from "lucide-react"
import { formatCompactCount } from "@/features/analytics/lib/map-admin-analytics"
import { useAdminPromotionsList } from "@/features/promotions/hooks/use-promotions"
import type { ProgressRow } from "../../types"
import {
  formatNairaCompact,
  percentOf,
  plural,
  type RoleHomeState,
} from "./shared"

const PLACEMENT_ROWS: {
  placement: PromotionPlacement
  label: string
  tone: ProgressRow["tone"]
}[] = [
  { placement: "home_banner", label: "Home banner", tone: "positive" },
  { placement: "for_you_feed", label: "For You feed", tone: "primary" },
  { placement: "player_preroll", label: "Pre-roll", tone: "warning" },
]

function topCampaigns(campaigns: AdminPromotionCampaign[]) {
  return campaigns
    .filter(
      (campaign) => campaign.status === "live" || campaign.status === "ended"
    )
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 3)
}

export function useMarketingAdminHome(range: AnalyticsRangeKey): RoleHomeState {
  const promotionsQuery = useAdminPromotionsList({ range })

  const summary = promotionsQuery.data?.summary
  const campaigns = promotionsQuery.data?.campaigns ?? []
  const live = campaigns.filter((campaign) => campaign.status === "live")
  const pendingCount = summary?.pendingCount ?? 0
  const pausedCount = campaigns.filter(
    (campaign) => campaign.status === "paused"
  ).length

  return {
    isPending: promotionsQuery.isPending,
    home: {
      metrics: [
        {
          label: "Live Campaigns",
          value: formatCompactCount(summary?.liveCount ?? 0),
          icon: Megaphone,
        },
        {
          label: "Pending Review",
          value: formatCompactCount(pendingCount),
          icon: Clock,
        },
        {
          label: `Impressions (${range})`,
          value: formatCompactCount(summary?.totalImpressions30d ?? 0),
          icon: TrendingUp,
        },
        {
          label: `Ad Spend (${range})`,
          value: formatNairaCompact(summary?.totalSpend30d ?? 0),
          icon: Wallet,
        },
      ],
      primary: {
        title: "Top Performing Campaigns",
        actionLabel: "Manage",
        actionTo: "promotions",
        emptyLabel: "No campaigns have run yet.",
        items: topCampaigns(campaigns).map((campaign) => ({
          id: campaign.id,
          title: `${campaign.title} — ${campaign.placementLabel}`,
          subtitle: `CTR ${campaign.ctr.toFixed(1)}% · ${formatNairaCompact(campaign.spent)} spent`,
          icon: Megaphone,
          tone: "danger",
          to: "promotions",
        })),
      },
      side: [
        {
          kind: "items",
          title: "Awaiting your call",
          items: [
            {
              id: "pending-campaigns",
              title: `${plural(pendingCount, "campaign")} pending review`,
              subtitle: "Approve or reject in Promotions",
              icon: Clock,
              tone: "warning",
              to: "promotions",
            },
            {
              id: "paused-campaigns",
              title: `${plural(pausedCount, "campaign")} paused`,
              subtitle: "Resume or end them",
              icon: PauseCircle,
              tone: "primary",
              to: "promotions",
            },
          ],
        },
        {
          kind: "progress",
          title: "Live placements",
          rows: PLACEMENT_ROWS.map(({ placement, label, tone }) => {
            const count = live.filter(
              (campaign) => campaign.placement === placement
            ).length
            return {
              label,
              value: String(count),
              percent: percentOf(count, live.length),
              tone,
            }
          }),
        },
      ],
    },
  }
}
