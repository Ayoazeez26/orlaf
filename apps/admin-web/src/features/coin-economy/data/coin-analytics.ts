import type { CoinEconomySettings } from "../types"

export const DEFAULT_COIN_SETTINGS: CoinEconomySettings = {
  coinName: "Sable Coins",
  baseConversionRate: "1 ₦ = 0.2 coins",
  allowCoinGifting: false,
  coinsExpireAfterInactivity: false,
}
