import {
  Clock,
  FileText,
  FolderKanban,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react"
import { useAdminAnalyticsSummary } from "@/features/analytics/api/analytics-hooks"
import { formatCompactCount } from "@/features/analytics/lib/map-admin-analytics"
import {
  useDiscoveryRailsQuery,
  useForYouPreviewQuery,
} from "@/features/discovery/api/discovery-hooks"
import { useApplicationsQuery } from "@/features/onboarding/api/onboarding-hooks"
import { formatRelative } from "@/features/onboarding/data/map-onboarding"
import { useProjectsQuery } from "@/features/projects/api/projects-hooks"
import { percentOf, plural, type RoleHomeState } from "./shared"

export function useContentAdminHome(): RoleHomeState {
  const summaryQuery = useAdminAnalyticsSummary()
  const submissionsQuery = useProjectsQuery({
    filter: "pending-review",
    page: 1,
    pageSize: 3,
  })
  const applicationsQuery = useApplicationsQuery({ filter: "pending" })
  const railsQuery = useDiscoveryRailsQuery()
  const forYouQuery = useForYouPreviewQuery()

  const summary = summaryQuery.data
  const pendingApplications = applicationsQuery.data?.stats.pending ?? 0

  const liveHomeRails = (railsQuery.data?.rails ?? []).filter(
    (rail) =>
      rail.surface === "home" && rail.status === "live" && rail.isVisible
  )
  const emptyHomeRails = liveHomeRails.filter(
    (rail) => rail.items.length === 0
  ).length
  const filledHomeRails = liveHomeRails.length - emptyHomeRails

  const forYou = forYouQuery.data
  const feedItems = (forYou?.items ?? []).filter((item) => item.inFeed)
  const feedCreators = new Set(
    feedItems.map((item) => item.creatorName ?? item.seriesId)
  ).size
  const notPlayable = forYou?.ineligible.length ?? 0
  const forYouTotal = (forYou?.items.length ?? 0) + notPlayable

  return {
    isPending: summaryQuery.isPending || submissionsQuery.isPending,
    home: {
      metrics: [
        {
          label: "Projects Live",
          value: formatCompactCount(summary?.published_series ?? 0),
          icon: FolderKanban,
        },
        {
          label: "Pending Review",
          value: formatCompactCount(summary?.pending_review_series ?? 0),
          icon: Clock,
        },
        {
          label: "Onboarding Queue",
          value: formatCompactCount(pendingApplications),
          icon: Users,
        },
        {
          // Live, visible Home rails that have no titles in them yet.
          label: "Discovery Slots Open",
          value: formatCompactCount(emptyHomeRails),
          icon: Sparkles,
        },
      ],
      primary: {
        title: "Submission Queue",
        actionLabel: "View all",
        actionTo: "projects",
        emptyLabel: "No submissions waiting for review.",
        items: (submissionsQuery.data?.items ?? []).map((series) => ({
          id: series.id,
          title:
            series.pendingEpisodeCount > 0 && series.reviewStatus === "approved"
              ? `${series.title} — ${plural(series.pendingEpisodeCount, "new episode")}`
              : series.title,
          subtitle: `Submitted by ${series.creatorName} · ${formatRelative(series.updatedAt)}`,
          icon: FileText,
          tone: "primary",
          to: "projects",
        })),
      },
      side: [
        {
          kind: "progress",
          title: "Discovery Health",
          rows: [
            {
              label: "Home shelves filled",
              value: `${filledHomeRails}/${liveHomeRails.length}`,
              percent: percentOf(filledHomeRails, liveHomeRails.length),
              tone: "positive",
            },
            {
              label: "For You creator mix",
              value: String(feedCreators),
              percent: percentOf(feedCreators, feedItems.length),
              tone: "primary",
            },
            {
              label: "Not playable in For You",
              value: String(notPlayable),
              percent: percentOf(notPlayable, forYouTotal),
              tone: "warning",
            },
          ],
        },
        {
          kind: "items",
          title: "Jump back in",
          items: [
            {
              id: "creator-applications",
              title: "New creator applications",
              subtitle: `${formatCompactCount(pendingApplications)} awaiting verification`,
              icon: UserPlus,
              tone: "primary",
              to: "onboarding",
            },
            {
              id: "curate-home-rails",
              title: "Curate Home rails",
              subtitle:
                emptyHomeRails > 0
                  ? `${plural(emptyHomeRails, "rail")} with no titles`
                  : `${plural(liveHomeRails.length, "rail")} live on Home`,
              icon: Sparkles,
              tone: "warning",
              to: "discovery",
            },
          ],
        },
      ],
    },
  }
}
