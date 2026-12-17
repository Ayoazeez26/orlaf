import type { LucideIcon } from "lucide-react"

export type PayoutStatus =
  | "pending"
  | "scheduled"
  | "processing"
  | "paid"
  | "failed"

export type PayoutView = "recent" | "analytics" | "settings"

export type PayoutFilter = "all" | PayoutStatus

export interface Payout {
  id: string
  reference: string
  creatorName: string
  creatorEmail: string
  cycle: string
  amount: number
  method: string
  status: PayoutStatus
  date: string
  failureReason: string | null
  /** The creator's bank account is a Paystack recipient. */
  transfersEnabled: boolean
}

export interface PayoutTrendPoint {
  month: string
  amount: number
}

export interface TopEarner {
  name: string
  amount: number
  percent: number
}

export interface PayoutSettings {
  defaultCreatorShare: number
  verifiedCreatorShare: number
  minimumPayoutThreshold: number
  payoutCadence: string
  holdPeriodDays: number
  autoPayoutsEnabled: boolean
}

export interface PayoutSummaryStat {
  label: string
  value: string
  icon: LucideIcon
}
