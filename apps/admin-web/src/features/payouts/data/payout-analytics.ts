import type { PayoutSettings } from "../types"

export const DEFAULT_PAYOUT_SETTINGS: PayoutSettings = {
  defaultCreatorShare: 60,
  verifiedCreatorShare: 70,
  minimumPayoutThreshold: 25_000,
  payoutCadence: "Monthly (1st)",
  holdPeriodDays: 14,
  autoPayoutsEnabled: true,
}
