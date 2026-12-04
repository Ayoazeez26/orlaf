import type { SubscriptionSettings } from "../types"

export const DEFAULT_SUBSCRIPTION_SETTINGS: SubscriptionSettings = {
  freeTrialDays: 7,
  annualDiscountPercent: 20,
  gracePeriodDays: 3,
  allowPlanChangesMidCycle: true,
  sendRenewalReminderEmail: true,
}
