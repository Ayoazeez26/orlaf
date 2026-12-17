import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createPayoutAccount,
  deletePayoutAccount,
  fetchPayoutBanks,
  fetchRevenueDashboard,
  requestPayout,
  resolvePayoutAccount,
  updatePayoutFrequency,
} from "../api/revenue-api"
import { revenueKeys } from "../data/query-keys"
import type { PayoutFrequency } from "../types"

export function useRevenueDashboard() {
  return useQuery({
    queryKey: revenueKeys.dashboard(),
    queryFn: fetchRevenueDashboard,
  })
}

export function usePayoutBanks(enabled = true) {
  return useQuery({
    queryKey: revenueKeys.banks(),
    queryFn: fetchPayoutBanks,
    enabled,
    staleTime: 6 * 60 * 60 * 1000,
  })
}

/** Looks up the account name once a bank and a 10-digit number are entered. */
export function useResolvePayoutAccount(
  bankCode: string,
  accountNumber: string
) {
  return useQuery({
    queryKey: revenueKeys.resolveAccount(bankCode, accountNumber),
    queryFn: () => resolvePayoutAccount(bankCode, accountNumber),
    enabled: Boolean(bankCode) && /^\d{10}$/.test(accountNumber),
    retry: false,
    staleTime: 10 * 60 * 1000,
  })
}

export function useUpdatePayoutFrequency() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (frequency: PayoutFrequency) =>
      updatePayoutFrequency(frequency),
    onSuccess: (data) => {
      queryClient.setQueryData(revenueKeys.dashboard(), data)
    },
  })
}

export function useCreatePayoutAccount() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPayoutAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: revenueKeys.dashboard() })
    },
  })
}

export function useDeletePayoutAccount() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePayoutAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: revenueKeys.dashboard() })
    },
  })
}

export function useRequestPayout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (amountMinor: number) =>
      requestPayout({ amount_minor: amountMinor }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: revenueKeys.dashboard() })
    },
  })
}
