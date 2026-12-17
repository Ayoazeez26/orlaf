import type {
  AdminPayoutActionResponse,
  AdminPayoutListQuery,
  AnalyticsRangeKey,
  ApproveAdminPayoutRequest,
} from "@sable/contracts"
import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import type { Payout } from "../types"
import {
  approveAdminPayout,
  disburseAdminPayout,
  fetchAdminPayoutAnalytics,
  fetchAdminPayoutStats,
  listAdminPayouts,
  mapPayoutStatus,
  markAdminPayoutPaid,
  rejectAdminPayout,
  syncAdminPayout,
} from "./payouts-api"

export const payoutKeys = {
  all: ["admin-payouts"] as const,
  list: (query: AdminPayoutListQuery = {}) =>
    [...payoutKeys.all, "list", query] as const,
  stats: (range: AnalyticsRangeKey = "30d") =>
    [...payoutKeys.all, "stats", range] as const,
  analytics: () => [...payoutKeys.all, "analytics"] as const,
}

export function useAdminPayouts(query: AdminPayoutListQuery = {}) {
  return useQuery({
    queryKey: payoutKeys.list(query),
    queryFn: () => listAdminPayouts(query),
  })
}

/** `paid_30d_minor` / `creators_paid_30d` cover `range` when given. */
export function useAdminPayoutStats(range?: AnalyticsRangeKey) {
  return useQuery({
    queryKey: payoutKeys.stats(range),
    queryFn: () => fetchAdminPayoutStats(range),
    placeholderData: (prev) => prev,
  })
}

export function useAdminPayoutAnalytics() {
  return useQuery({
    queryKey: payoutKeys.analytics(),
    queryFn: () => fetchAdminPayoutAnalytics(),
  })
}

export function useCreatorPayouts(creatorId: string) {
  return useAdminPayouts({ creator_id: creatorId, pageSize: 50 })
}

export function useApproveAdminPayout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      payoutId,
      body,
    }: {
      payoutId: string
      body: ApproveAdminPayoutRequest
    }) => approveAdminPayout(payoutId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: payoutKeys.all })
    },
  })
}

export function useMarkAdminPayoutPaid() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payoutId: string) => markAdminPayoutPaid(payoutId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: payoutKeys.all })
    },
  })
}

/**
 * Puts the status the server just returned on the payout's row right away;
 * the refetch that follows fills in everything else.
 */
function showReturnedStatus(
  queryClient: QueryClient,
  result: AdminPayoutActionResponse
) {
  queryClient.setQueriesData<{ items: Payout[]; total: number }>(
    { queryKey: [...payoutKeys.all, "list"] },
    (data) =>
      data && {
        ...data,
        items: data.items.map((item) =>
          item.id === result.id
            ? { ...item, status: mapPayoutStatus(result.status) }
            : item
        ),
      }
  )
}

export function useDisburseAdminPayout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payoutId: string) => disburseAdminPayout(payoutId),
    onSuccess: (result) => showReturnedStatus(queryClient, result),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: payoutKeys.all })
    },
  })
}

export function useSyncAdminPayout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payoutId: string) => syncAdminPayout(payoutId),
    onSuccess: (result) => showReturnedStatus(queryClient, result),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: payoutKeys.all })
    },
  })
}

export function useRejectAdminPayout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ payoutId, reason }: { payoutId: string; reason?: string }) =>
      rejectAdminPayout(payoutId, reason),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: payoutKeys.all })
    },
  })
}
