import type {
  CreateCreatorPayoutAccountRequest,
  CreateCreatorPayoutRequestBody,
  CreateCreatorPayoutRequestResponse,
  CreatorPayoutAccount,
  CreatorRevenueDashboard,
  PayoutBank,
  ResolvePayoutAccountResponse,
} from "@sable/contracts"
import { apiRequest } from "@/lib/http-client"
import { mapRevenueDashboard } from "../lib/map-revenue-dashboard"
import type { PayoutFrequency, RevenueDashboardData } from "../types"

const BASE = "/api/v1/studio/revenue"

export async function fetchRevenueDashboard(): Promise<RevenueDashboardData> {
  const data = await apiRequest<CreatorRevenueDashboard>(`${BASE}/dashboard`)
  return mapRevenueDashboard(data)
}

export function fetchPayoutBanks(): Promise<PayoutBank[]> {
  return apiRequest<PayoutBank[]>(`${BASE}/banks`)
}

export function resolvePayoutAccount(
  bankCode: string,
  accountNumber: string
): Promise<ResolvePayoutAccountResponse> {
  const params = new URLSearchParams({
    bank_code: bankCode,
    account_number: accountNumber,
  })
  return apiRequest<ResolvePayoutAccountResponse>(
    `${BASE}/banks/resolve?${params.toString()}`
  )
}

export async function createPayoutAccount(
  body: CreateCreatorPayoutAccountRequest
): Promise<CreatorPayoutAccount> {
  return apiRequest<CreatorPayoutAccount>(`${BASE}/payout-accounts`, {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export async function deletePayoutAccount(accountId: string): Promise<void> {
  await apiRequest(`${BASE}/payout-accounts/${encodeURIComponent(accountId)}`, {
    method: "DELETE",
  })
}

export async function requestPayout(
  body: CreateCreatorPayoutRequestBody
): Promise<CreateCreatorPayoutRequestResponse> {
  return apiRequest<CreateCreatorPayoutRequestResponse>(
    `${BASE}/payout-requests`,
    {
      method: "POST",
      body: JSON.stringify(body),
    }
  )
}

export async function updatePayoutFrequency(
  frequency: PayoutFrequency
): Promise<RevenueDashboardData> {
  void frequency
  return fetchRevenueDashboard()
}
