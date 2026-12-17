import type {
  AdminPayoutActionResponse,
  AdminPayoutAnalytics,
  AdminPayoutListQuery,
  AdminPayoutListResponse,
  AdminPayoutStats,
  AnalyticsRangeKey,
  ApproveAdminPayoutRequest,
} from "@sable/contracts"
import { apiRequest } from "@/lib/http-client"
import type { Payout } from "../types"

const BASE = "/api/v1/admin/payouts"

export function fetchAdminPayoutStats(
  range?: AnalyticsRangeKey
): Promise<AdminPayoutStats> {
  return apiRequest<AdminPayoutStats>(
    `${BASE}/stats${range ? `?range=${range}` : ""}`
  )
}

export function fetchAdminPayoutAnalytics(): Promise<AdminPayoutAnalytics> {
  return apiRequest<AdminPayoutAnalytics>(`${BASE}/analytics`)
}

export function mapPayoutStatus(
  status: AdminPayoutListResponse["items"][number]["status"]
): Payout["status"] {
  if (status === "rejected") return "failed"
  return status
}

function mapPayout(item: AdminPayoutListResponse["items"][number]): Payout {
  return {
    id: item.id,
    reference: item.reference,
    creatorName: item.creator_name,
    creatorEmail: item.creator_email,
    cycle: item.cycle,
    amount: Math.round(item.amount_minor / 100),
    method: item.method,
    status: mapPayoutStatus(item.status),
    date: item.date,
    failureReason: item.failure_reason,
    transfersEnabled: item.transfers_enabled,
  }
}

export async function listAdminPayouts(
  query: AdminPayoutListQuery = {}
): Promise<{ items: Payout[]; total: number }> {
  const params = new URLSearchParams()
  if (query.status) params.set("status", query.status)
  if (query.creator_id) params.set("creator_id", query.creator_id)
  if (query.q) params.set("q", query.q)
  if (query.page) params.set("page", String(query.page))
  if (query.pageSize) params.set("pageSize", String(query.pageSize))
  const qs = params.toString()

  const response = await apiRequest<AdminPayoutListResponse>(
    `${BASE}${qs ? `?${qs}` : ""}`
  )

  return {
    items: response.items.map(mapPayout),
    total: response.total,
  }
}

export async function approveAdminPayout(
  payoutId: string,
  body: ApproveAdminPayoutRequest
): Promise<void> {
  await apiRequest(`${BASE}/${encodeURIComponent(payoutId)}/approve`, {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export async function markAdminPayoutPaid(payoutId: string): Promise<void> {
  await apiRequest(`${BASE}/${encodeURIComponent(payoutId)}/mark-paid`, {
    method: "POST",
  })
}

/** Sends an approved payout to the creator's bank through Paystack. */
export function disburseAdminPayout(
  payoutId: string
): Promise<AdminPayoutActionResponse> {
  return apiRequest<AdminPayoutActionResponse>(
    `${BASE}/${encodeURIComponent(payoutId)}/disburse`,
    { method: "POST" }
  )
}

export function syncAdminPayout(
  payoutId: string
): Promise<AdminPayoutActionResponse> {
  return apiRequest<AdminPayoutActionResponse>(
    `${BASE}/${encodeURIComponent(payoutId)}/sync`,
    { method: "POST" }
  )
}

export async function rejectAdminPayout(
  payoutId: string,
  reason?: string
): Promise<void> {
  await apiRequest(`${BASE}/${encodeURIComponent(payoutId)}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  })
}
