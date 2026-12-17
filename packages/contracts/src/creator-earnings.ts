export const CreatorRevenueSplitTier = {
  VERIFIED: "verified",
  TOP: "top",
  EXCLUSIVE: "exclusive",
} as const

export type CreatorRevenueSplitTier =
  (typeof CreatorRevenueSplitTier)[keyof typeof CreatorRevenueSplitTier]

export const CREATOR_REVENUE_SPLIT_TIERS = Object.values(
  CreatorRevenueSplitTier
)

export enum CreatorEarningsEntryType {
  GIFT_CREDIT = "gift_credit",
  UNLOCK_CREDIT = "unlock_credit",
  PAYOUT_DEBIT = "payout_debit",
  ADJUSTMENT = "adjustment",
  PROMOTION_DEBIT = "promotion_debit",
  PROMOTION_REFUND = "promotion_refund",
  /** Earnings taken back because the viewer's coin purchase was refunded. */
  REFUND_CLAWBACK = "refund_clawback",
}

export enum CreatorEarningsDirection {
  CREDIT = "credit",
  DEBIT = "debit",
}

export enum PayoutRequestStatus {
  PENDING = "pending",
  SCHEDULED = "scheduled",
  /** Sent to Paystack; waiting for the transfer webhook. */
  PROCESSING = "processing",
  PAID = "paid",
  FAILED = "failed",
  REJECTED = "rejected",
}

export interface CreatorRevenueWallet {
  available_minor: number
  pending_minor: number
  currency: string
  auto_payout_enabled: boolean
  next_auto_payout_at: string | null
  minimum_payout_minor: number
  hold_period_days: number
}

export interface CreatorRevenueActivityItem {
  id: string
  type: CreatorEarningsDirection
  label: string
  amount_minor: number
  created_at: string
}

export interface CreatorRevenueEarningsPoint {
  month: string
  amount_minor: number
}

export interface CreatorPayoutAccount {
  id: string
  bank_name: string
  last4: string
  /** Account name as resolved by the bank. */
  holder_name: string
  is_primary: boolean
  /** False for accounts added before Paystack payouts; the creator must re-add them. */
  transfers_enabled: boolean
  created_at: string
}

/** A bank that can receive Paystack transfers. */
export interface PayoutBank {
  code: string
  name: string
}

export interface ResolvePayoutAccountQuery {
  bank_code: string
  account_number: string
}

export interface ResolvePayoutAccountResponse {
  account_name: string
  bank_name: string
}

export interface CreatorPayoutHistoryItem {
  id: string
  reference: string
  bank_name: string
  last4: string
  amount_minor: number
  status: PayoutRequestStatus
  created_at: string
  processed_at: string | null
  failure_reason: string | null
}

export interface CreatorRevenueDashboard {
  wallet: CreatorRevenueWallet
  wallet_activity: CreatorRevenueActivityItem[]
  earnings_over_time: CreatorRevenueEarningsPoint[]
  recent_payouts: CreatorPayoutHistoryItem[]
  bank_accounts: CreatorPayoutAccount[]
  creator_share_percent: number
}

export interface CreateCreatorPayoutAccountRequest {
  /** Paystack bank code from GET /studio/revenue/banks. */
  bank_code: string
  /** 10-digit NUBAN. Sent to Paystack and never stored by us. */
  account_number: string
  is_primary?: boolean
}

export interface CreateCreatorPayoutRequestBody {
  amount_minor: number
  payout_account_id?: string
}

export interface CreateCreatorPayoutRequestResponse {
  id: string
  reference: string
  amount_minor: number
  status: PayoutRequestStatus
  created_at: string
}

export interface AdminPayoutListItem {
  id: string
  reference: string
  creator_id: string
  creator_name: string
  creator_email: string
  cycle: string
  amount_minor: number
  method: string
  account_last4: string
  status: PayoutRequestStatus
  date: string
  scheduled_for: string | null
  failure_reason: string | null
  /** The bank account has a Paystack recipient, so "Send via Paystack" works. */
  transfers_enabled: boolean
}

export interface AdminPayoutListResponse {
  items: AdminPayoutListItem[]
  total: number
}

export interface AdminPayoutListQuery {
  status?: PayoutRequestStatus | "all"
  creator_id?: string
  q?: string
  page?: number
  pageSize?: number
}

/** A figure for the last 30 days next to the same figure for the 30 before. */
export interface AdminPayoutPeriodValue {
  /** Null when there was nothing to measure (e.g. no payouts settled). */
  current: number | null
  previous: number | null
}

export interface AdminPayoutTrendPoint {
  /** Calendar month in Africa/Lagos time, "YYYY-MM". */
  month: string
  paid_minor: number
}

export interface AdminPayoutTopEarner {
  creator_id: string
  name: string
  /** Gift and unlock earnings credited since `cycle_start`. */
  earned_minor: number
}

export interface AdminPayoutAnalytics {
  currency: string
  /** Paid payouts per month, oldest first: the current month and the 5 before. */
  trend: AdminPayoutTrendPoint[]
  /** Paid in the last 30 days vs the 30 before. */
  paid_minor: AdminPayoutPeriodValue
  /** Start of the current cycle (calendar month, Africa/Lagos), ISO. */
  cycle_start: string
  top_earners: AdminPayoutTopEarner[]
  /** Mean amount of payouts paid in the period. */
  avg_payout_minor: AdminPayoutPeriodValue
  /** Share (0–1) of paid payouts with a scheduled date that were paid by the end of that day. */
  on_time_rate: AdminPayoutPeriodValue
  /** Share (0–1) of settled payouts (paid, failed or rejected) that failed or were rejected. */
  failure_rate: AdminPayoutPeriodValue
  /** Creator earnings still inside the hold period: now, and 30 days ago. */
  hold_balance_minor: AdminPayoutPeriodValue
}

export interface AdminPayoutStats {
  paid_30d_minor: number
  pending_minor: number
  creators_paid_30d: number
  pending_count: number
}

export interface RejectAdminPayoutRequest {
  reason?: string
}

export interface AdminPayoutActionResponse {
  id: string
  status: PayoutRequestStatus
  /** Set when Paystack has not confirmed the result yet. */
  message?: string
}

export interface ApproveAdminPayoutRequest {
  scheduled_for: string
  internal_note?: string
}

export interface AdminRevenueSplitTier {
  id: CreatorRevenueSplitTier
  label: string
  creator_percent: number
  /** Always 100 - creator_percent. */
  platform_percent: number
}

export interface AdminRevenueSplitKpi {
  label: string
  value_minor: number
  change_percent?: number
}

export interface AdminRevenueSplitDashboard {
  kpis: AdminRevenueSplitKpi[]
  tiers: AdminRevenueSplitTier[]
  settings: {
    currency: string
    coin_to_minor_units: number
    hold_period_days: number
    minimum_payout_minor: number
    auto_payouts_enabled: boolean
    /** Kobo per 1,000 promotion impressions. */
    promotion_cpm_minor: number
  }
}

export interface UpdateAdminRevenueSplitTierRequest {
  creator_percent: number
  /** Optional; if sent it must equal 100 - creator_percent. */
  platform_percent?: number
}

export interface UpdatePlatformPayoutSettingsRequest {
  currency?: string
  holdPeriodDays?: number
  minimumPayoutMinor?: number
  autoPayoutsEnabled?: boolean
  /** Kobo per 1,000 promotion impressions. */
  promotionCpmMinor?: number
}
