import type { AnalyticsRangeKey } from "@sable/contracts"
import { PayoutRequestStatus } from "@sable/contracts"
import { useQuery } from "@tanstack/react-query"
import { Banknote, Coins, CreditCard, Link, Users, Wallet } from "lucide-react"
import { formatCompactCount } from "@/features/analytics/lib/map-admin-analytics"
import { useAdminEconomyStats } from "@/features/coin-economy/api/coin-economy-hooks"
import {
  useAdminPayoutStats,
  useAdminPayouts,
} from "@/features/payouts/api/payouts-hooks"
import { fetchAdminSubscriptionStats } from "@/features/subscriptions/api/subscriptions-api"
import {
  subscriptionKeys,
  useAdminSubscriptionPurchases,
} from "@/features/subscriptions/api/subscriptions-hooks"
import { rangeDaysLabel } from "../../components/date-range-select"
import {
  formatKoboCompact,
  percentOf,
  plural,
  type RoleHomeState,
} from "./shared"

/** Only the totals are read, so fetch one row per status. */
function usePayoutCount(status: PayoutRequestStatus) {
  const query = useAdminPayouts({ status, page: 1, pageSize: 1 })
  return query.data?.total ?? 0
}

export function useFinanceAdminHome(range: AnalyticsRangeKey): RoleHomeState {
  const subscriptionStatsQuery = useQuery({
    queryKey: [...subscriptionKeys.stats(), "raw"],
    queryFn: fetchAdminSubscriptionStats,
  })
  const economyQuery = useAdminEconomyStats(range)
  const payoutStatsQuery = useAdminPayoutStats(range)
  const failedSubscriptionsQuery = useAdminSubscriptionPurchases({
    filter: "failed",
    page: 1,
    pageSize: 1,
  })
  const scheduledCount = usePayoutCount(PayoutRequestStatus.SCHEDULED)
  const pendingCount = usePayoutCount(PayoutRequestStatus.PENDING)
  const failedCount = usePayoutCount(PayoutRequestStatus.FAILED)

  const subscriptionSummary = subscriptionStatsQuery.data?.summary ?? []
  const summaryValue = (key: string) =>
    subscriptionSummary.find((row) => row.key === key)?.value ?? "0"
  const economy = economyQuery.data
  const payoutStats = payoutStatsQuery.data
  const failedSubscriptions = failedSubscriptionsQuery.data?.total ?? 0
  const cycleTotal = scheduledCount + pendingCount + failedCount

  return {
    isPending:
      subscriptionStatsQuery.isPending ||
      economyQuery.isPending ||
      payoutStatsQuery.isPending,
    home: {
      metrics: [
        { label: "MRR", value: summaryValue("mrr"), icon: CreditCard },
        {
          label: "Active Subscribers",
          value: summaryValue("paid_subscribers"),
          icon: Users,
        },
        {
          label: "Coins In Circulation",
          value: formatCompactCount(economy?.coins_in_circulation ?? 0),
          icon: Link,
        },
        {
          label: "Pending Payouts",
          value: formatKoboCompact(payoutStats?.pending_minor ?? 0),
          icon: Wallet,
        },
      ],
      primary: {
        title: "Payout Cycle",
        actionLabel: "View cycle",
        actionTo: "payouts",
        progress: [
          {
            label: "Scheduled",
            value: String(scheduledCount),
            percent: percentOf(scheduledCount, cycleTotal),
            tone: "positive",
          },
          {
            label: "Awaiting approval",
            value: String(pendingCount),
            percent: percentOf(pendingCount, cycleTotal),
            tone: "warning",
          },
          {
            label: "Failed",
            value: String(failedCount),
            percent: percentOf(failedCount, cycleTotal),
            tone: "danger",
          },
        ],
        items: [
          {
            id: "payouts-awaiting-approval",
            title: `${plural(payoutStats?.pending_count ?? 0, "payout")} awaiting approval`,
            subtitle: `${formatKoboCompact(payoutStats?.pending_minor ?? 0)} requested`,
            icon: Banknote,
            tone: "positive",
            to: "payouts",
          },
          {
            id: "failed-subscriptions",
            title: `${plural(failedSubscriptions, "failed subscription")}`,
            subtitle: "Payments that didn't go through",
            icon: CreditCard,
            tone: "danger",
            to: "subscriptions",
          },
        ],
      },
      side: [
        {
          kind: "items",
          title: "Coin economy",
          actionLabel: "Open",
          actionTo: "coin-economy",
          items: [
            {
              id: "coins-sold",
              title: `${formatCompactCount(economy?.coins_sold_30d ?? 0)} coins sold`,
              subtitle: `${plural(economy?.purchases_30d ?? 0, "purchase")} in the last ${rangeDaysLabel(range)}`,
              icon: Coins,
              tone: "warning",
              to: "coin-economy",
            },
            {
              id: "coins-spent",
              title: `${formatCompactCount(economy?.coins_spent_30d ?? 0)} coins spent`,
              subtitle: `${plural(economy?.unlocks_30d ?? 0, "unlock")} · ${plural(economy?.gifts_sent_30d ?? 0, "gift")}`,
              icon: Coins,
              tone: "warning",
              to: "coin-economy",
            },
          ],
        },
        {
          kind: "stats",
          title: `Last ${rangeDaysLabel(range)}`,
          rows: [
            {
              label: "Paid out to creators",
              value: formatKoboCompact(payoutStats?.paid_30d_minor ?? 0),
            },
            {
              label: "Creators paid",
              value: formatCompactCount(payoutStats?.creators_paid_30d ?? 0),
            },
            {
              label: "Coin refunds",
              value: formatCompactCount(economy?.refunds_30d ?? 0),
            },
          ],
        },
      ],
    },
  }
}
