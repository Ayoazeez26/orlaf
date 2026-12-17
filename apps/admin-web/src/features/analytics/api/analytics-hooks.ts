import type { AnalyticsRangeKey } from "@sable/contracts"
import { useQuery } from "@tanstack/react-query"
import {
  fetchAdminAnalyticsOverview,
  fetchAdminAnalyticsSummary,
} from "./analytics-api"

export const adminAnalyticsKeys = {
  all: ["admin", "analytics"] as const,
  overview: (range: AnalyticsRangeKey) =>
    [...adminAnalyticsKeys.all, "overview", range] as const,
}

export function useAdminAnalyticsOverview(range: AnalyticsRangeKey) {
  return useQuery({
    queryKey: adminAnalyticsKeys.overview(range),
    queryFn: () => fetchAdminAnalyticsOverview(range),
  })
}

/** `views_30d` covers `range` when given (default 30 days). */
export function useAdminAnalyticsSummary(range?: AnalyticsRangeKey) {
  return useQuery({
    queryKey: [...adminAnalyticsKeys.all, "summary", range ?? "30d"] as const,
    queryFn: () => fetchAdminAnalyticsSummary(range),
    // Keep the old numbers on screen while another range loads.
    placeholderData: (prev) => prev,
  })
}
