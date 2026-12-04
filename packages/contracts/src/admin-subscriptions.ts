import { DEFAULT_VIP_PRODUCT_IDS } from "./subscriptions.js"

/** Nominal NGN amounts for admin MRR estimates (store prices are source of truth in RC). */
export const VIP_PLAN_NOMINAL_NGN: Record<
  (typeof DEFAULT_VIP_PRODUCT_IDS)[number],
  { label: string; amount_ngn: number; interval: "month" | "year" }
> = {
  sable_vip_monthly: {
    label: "Monthly",
    amount_ngn: 3_500,
    interval: "month",
  },
  sable_vip_annual: {
    label: "Annual",
    amount_ngn: 25_000,
    interval: "year",
  },
}

export type AdminSubscriptionPurchaseStatus = "paid" | "refunded" | "failed"

export type AdminSubscriptionPurchaseFilter =
  | "all"
  | AdminSubscriptionPurchaseStatus

export interface AdminSubscriptionPlanTier {
  id: string
  product_id: string | null
  label: string
  price_label: string
  interval: "week" | "month" | "year" | "forever"
  sublabel: string
  is_store_sku: boolean
}

export interface AdminSubscriptionPlan {
  id: string
  name: string
  description: string
  is_live: boolean
  is_read_only: boolean
  tiers: AdminSubscriptionPlanTier[]
}

export interface AdminSubscriptionSummaryStat {
  key: string
  label: string
  value: string
  raw_value?: number
}

export interface AdminSubscriptionMrrPoint {
  /** Short month label, e.g. "Dec". */
  month: string
  /** Calendar month in Africa/Lagos time, "YYYY-MM". */
  month_key: string
  /**
   * Estimated MRR at the end of the month (live for the current month). Null
   * for months before daily snapshots began.
   */
  amount_ngn: number | null
  active_count: number | null
}

export interface AdminSubscriptionPlanMixItem {
  label: string
  count: number
  percent: number
}

export type AdminSubscriptionMetricKey =
  | "new_30d"
  | "ended_30d"
  | "arpu"
  | "ltv"

export interface AdminSubscriptionAnalyticsMetric {
  key: AdminSubscriptionMetricKey
  label: string
  /** Formatted current value; "—" when it can't be measured yet. */
  value: string
  raw_value: number | null
  /** The same figure for the previous 30 days; null when not tracked then. */
  previous_value: number | null
  /** Null when there's no previous value to compare with. */
  change_percent: number | null
  increase_is_good: boolean
  /** What the figure covers. */
  caption: string
}

export interface AdminSubscriptionStats {
  summary: AdminSubscriptionSummaryStat[]
  /** Current month and the 5 before, oldest first. */
  mrr_trend: AdminSubscriptionMrrPoint[]
  /** Live MRR vs 30 days ago; null without a snapshot from then. */
  mrr_change_percent: number | null
  plan_mix: AdminSubscriptionPlanMixItem[]
  metrics: AdminSubscriptionAnalyticsMetric[]
  /** First day ("YYYY-MM-DD", Lagos) with a subscription snapshot. */
  history_since: string | null
  /** When subscription events started being recorded (ISO). */
  events_since: string | null
}

export interface AdminSubscriptionPurchase {
  id: string
  invoice: string
  account_id: string
  user_name: string
  user_email: string
  plan: string
  product_id: string
  amount_ngn: number
  method: string
  status: AdminSubscriptionPurchaseStatus
  date: string
  expires_at: string | null
}

export interface AdminSubscriptionPurchaseListQuery {
  filter?: AdminSubscriptionPurchaseFilter
  q?: string
  page?: number
  pageSize?: number
}

export interface AdminSubscriptionPurchaseListResponse {
  items: AdminSubscriptionPurchase[]
  total: number
  page: number
  pageSize: number
}

export interface AdminSubscriptionPlansResponse {
  items: AdminSubscriptionPlan[]
}

/** Read-only — trials and billing are configured in RevenueCat / app stores. */
export interface AdminSubscriptionSettings {
  free_trial_days: number
  annual_discount_percent: number
  grace_period_days: number
  allow_plan_changes_mid_cycle: boolean
  send_renewal_reminder_email: boolean
  is_read_only: true
  managed_in: "revenuecat"
}
