import type { AnalyticsRangeKey, AuditLogEntry } from "@sable/contracts"
import {
  AlertTriangle,
  Clock,
  Eye,
  FolderOpen,
  TrendingUp,
  Users,
} from "lucide-react"
import { useAdminAnalyticsSummary } from "@/features/analytics/api/analytics-hooks"
import { formatCompactCount } from "@/features/analytics/lib/map-admin-analytics"
import { useAuditLogQuery } from "@/features/audit-log/api/audit-hooks"
import { auditActionConfig } from "@/features/audit-log/constants"
import type { PanelItem, Tone } from "../../types"
import { percentOf, type RoleHomeState } from "./shared"

function auditTone(action: AuditLogEntry["action"]): Tone {
  if (
    action.includes("rejected") ||
    action.includes("deleted") ||
    action.includes("suspended") ||
    action.includes("dismissed")
  ) {
    return "danger"
  }
  if (
    action.includes("published") ||
    action.includes("approved") ||
    action.includes("verified") ||
    action.includes("resolved")
  ) {
    return "positive"
  }
  if (action.includes("report")) return "warning"
  return "primary"
}

function mapAuditItem(entry: AuditLogEntry): PanelItem {
  const config = auditActionConfig(entry.action)
  return {
    id: entry.id,
    title: config.label,
    subtitle: `${entry.target} · ${entry.userName}`,
    icon: config.icon,
    tone: auditTone(entry.action),
    trailing: entry.time,
  }
}

export function useSuperAdminHome(range: AnalyticsRangeKey): RoleHomeState {
  const summaryQuery = useAdminAnalyticsSummary(range)
  const auditQuery = useAuditLogQuery({ page: 1, pageSize: 6 })

  const summary = summaryQuery.data
  const published = summary?.published_series ?? 0
  const pending = summary?.pending_review_series ?? 0
  const flagged = summary?.flagged_series ?? 0
  const statusTotal = published + pending + flagged

  return {
    isPending: summaryQuery.isPending,
    home: {
      metrics: [
        {
          label: "Total Users",
          value: formatCompactCount(summary?.total_users ?? 0),
          icon: Users,
        },
        {
          label: "Total Content",
          value: formatCompactCount(published),
          icon: TrendingUp,
        },
        {
          label: `Platform Views (${range})`,
          value: formatCompactCount(summary?.views_30d ?? 0),
          icon: Eye,
        },
        {
          label: "Active Creators",
          value: formatCompactCount(summary?.total_creators ?? 0),
          icon: FolderOpen,
        },
      ],
      primary: {
        title: "Recent Activity",
        actionLabel: "View All",
        actionTo: "audit-log",
        emptyLabel: "No recent admin activity yet.",
        items: (auditQuery.data?.items ?? []).map(mapAuditItem),
      },
      side: [
        {
          kind: "progress",
          title: "Content Status",
          rows: [
            {
              label: "Published",
              value: formatCompactCount(published),
              percent: percentOf(published, statusTotal),
              tone: "positive",
            },
            {
              label: "Pending Review",
              value: formatCompactCount(pending),
              percent: percentOf(pending, statusTotal),
              tone: "warning",
            },
            {
              label: "Flagged",
              value: formatCompactCount(flagged),
              percent: percentOf(flagged, statusTotal),
              tone: "danger",
            },
          ],
        },
        {
          kind: "items",
          title: "Quick Actions",
          items: [
            {
              id: "pending-approvals",
              title: "Pending Approvals",
              subtitle: `${formatCompactCount(pending)} awaiting`,
              icon: Clock,
              tone: "warning",
              to: "projects",
            },
            {
              id: "flagged-content",
              title: "Flagged Content",
              subtitle: `${formatCompactCount(flagged)} to review`,
              icon: AlertTriangle,
              tone: "danger",
              to: "moderation",
            },
          ],
        },
      ],
    },
  }
}
