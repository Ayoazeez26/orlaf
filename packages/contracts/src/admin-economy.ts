import type { CoinBundle } from "./economy.js"

export interface AdminCoinBundle extends CoinBundle {
  createdAt: string
  updatedAt: string
}

export interface AdminCoinBundleListResponse {
  items: AdminCoinBundle[]
}

export interface CreateAdminCoinBundleRequest {
  productId: string
  name: string
  coins: number
  bonusCoins?: number
  priceLabel: string
  isLive?: boolean
}

export interface UpdateAdminCoinBundleRequest {
  productId?: string
  name?: string
  coins?: number
  bonusCoins?: number
  priceLabel?: string
  isLive?: boolean
}

export type AdminCoinPurchaseStatus = "paid" | "refunded" | "failed"

export type AdminCoinPurchaseFilter = "all" | AdminCoinPurchaseStatus

export interface AdminCoinPurchase {
  id: string
  receipt: string
  account_id: string
  user_name: string
  user_email: string
  bundle_label: string
  coins: number
  amount_label: string
  method: string
  status: AdminCoinPurchaseStatus
  created_at: string
}

export interface AdminCoinPurchaseListQuery {
  filter?: AdminCoinPurchaseFilter
  q?: string
  page?: number
  pageSize?: number
}

export interface AdminCoinPurchaseListResponse {
  items: AdminCoinPurchase[]
  total: number
  page: number
  pageSize: number
}

export interface AdminEconomySpendCategory {
  label: string
  percent: number
}

export interface AdminEconomyCoinsSoldPoint {
  /** Short month label, e.g. "Dec". */
  month: string
  /** Calendar month in Africa/Lagos time, "YYYY-MM". */
  month_key: string
  coins: number
}

/** Coin activity over one 30-day window. */
export interface AdminEconomyPeriod {
  coins_sold: number
  coins_spent: number
  purchases: number
  refunds: number
  /** Distinct accounts that bought coins. */
  buyers: number
}

export interface AdminEconomyStats {
  coins_in_circulation: number
  coins_sold_30d: number
  coins_spent_30d: number
  gifts_sent_30d: number
  purchases_30d: number
  unlocks_30d: number
  refunds_30d: number
  /** Distinct accounts that bought coins in the last 30 days. */
  buyers_30d: number
  /** The same figures for the 30 days before the last 30. */
  previous_30d: AdminEconomyPeriod
  /** Current month and the 5 before, oldest first, zero-filled. */
  coins_sold_by_month: AdminEconomyCoinsSoldPoint[]
  spend_categories: AdminEconomySpendCategory[]
}
