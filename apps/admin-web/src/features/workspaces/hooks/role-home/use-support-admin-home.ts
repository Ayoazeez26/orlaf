import type { SupportTicket, SupportTicketPriority } from "@sable/contracts"
import {
  AlertTriangle,
  LifeBuoy,
  MessageSquare,
  ShieldCheck,
  Siren,
} from "lucide-react"
import { formatCompactCount } from "@/features/analytics/lib/map-admin-analytics"
import { useModerationReportsQuery } from "@/features/moderation/api/moderation-hooks"
import { useApplicationsQuery } from "@/features/onboarding/api/onboarding-hooks"
import { useAdminTicketsQuery } from "@/features/support/api/support-hooks"
import type { Tone } from "../../types"
import { percentOf, type RoleHomeState } from "./shared"

const PRIORITY_TONE: Record<SupportTicketPriority, Tone> = {
  urgent: "danger",
  high: "warning",
  normal: "primary",
}

const STATUS_LABEL: Record<SupportTicket["status"], string> = {
  open: "Waiting",
  "in-progress": "In progress",
  resolved: "Resolved",
  closed: "Closed",
}

function isUnresolved(ticket: SupportTicket) {
  return ticket.status === "open" || ticket.status === "in-progress"
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function useSupportAdminHome(): RoleHomeState {
  const reportsQuery = useModerationReportsQuery({
    filter: "pending",
    page: 1,
    pageSize: 3,
  })
  const applicationsQuery = useApplicationsQuery({ filter: "pending" })
  const ticketsQuery = useAdminTicketsQuery()

  const ticketStats = ticketsQuery.data?.stats
  const tickets = ticketsQuery.data?.items ?? []
  const unresolved = tickets.filter(isUnresolved)
  const urgentCount = unresolved.filter(
    (ticket) => ticket.priority === "urgent"
  ).length
  const open = ticketStats?.open ?? 0
  const active = ticketStats?.active ?? 0
  const resolved = ticketStats?.resolved ?? 0
  const ticketTotal = open + active + resolved + (ticketStats?.closed ?? 0)

  return {
    isPending: reportsQuery.isPending || ticketsQuery.isPending,
    home: {
      metrics: [
        {
          label: "Open Reports",
          value: formatCompactCount(reportsQuery.data?.stats.pending ?? 0),
          icon: AlertTriangle,
        },
        {
          label: "Pending Verification",
          value: formatCompactCount(applicationsQuery.data?.stats.pending ?? 0),
          icon: ShieldCheck,
        },
        {
          label: "Support Tickets",
          value: formatCompactCount(open + active),
          icon: MessageSquare,
        },
        {
          label: "Urgent Tickets",
          value: formatCompactCount(urgentCount),
          icon: Siren,
        },
      ],
      primary: {
        title: "Flagged content",
        actionLabel: "Open queue",
        actionTo: "moderation",
        emptyLabel: "No reports waiting for review.",
        items: (reportsQuery.data?.items ?? []).map((report) => ({
          id: report.id,
          title: `${report.reason} — ‘${report.title}’`,
          subtitle: `${capitalize(report.severity)} severity · ${report.reported}`,
          icon: AlertTriangle,
          tone: report.severity === "high" ? "danger" : "warning",
          to: "moderation",
        })),
      },
      side: [
        {
          kind: "items",
          title: "Support inbox",
          actionLabel: "Open",
          actionTo: "support",
          emptyLabel: "Inbox zero — no open tickets.",
          items: unresolved.slice(0, 3).map((ticket) => ({
            id: ticket.id,
            title: `${ticket.subject} — ${ticket.userName}`,
            subtitle: `${STATUS_LABEL[ticket.status]} · ${ticket.lastActivity}`,
            icon: LifeBuoy,
            tone: PRIORITY_TONE[ticket.priority],
            to: "support",
          })),
        },
        {
          kind: "progress",
          title: "Tickets",
          rows: [
            {
              label: "Resolved",
              value: formatCompactCount(resolved),
              percent: percentOf(resolved, ticketTotal),
              tone: "positive",
            },
            {
              label: "In progress",
              value: formatCompactCount(active),
              percent: percentOf(active, ticketTotal),
              tone: "primary",
            },
            {
              label: "Waiting",
              value: formatCompactCount(open),
              percent: percentOf(open, ticketTotal),
              tone: "warning",
            },
          ],
        },
      ],
    },
  }
}
