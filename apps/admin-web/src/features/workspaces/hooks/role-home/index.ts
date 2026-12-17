import type { AnalyticsRangeKey } from "@sable/contracts"
import type { WorkspaceRoleId } from "../../types"
import type { RoleHomeState } from "./shared"
import { useContentAdminHome } from "./use-content-admin-home"
import { useFinanceAdminHome } from "./use-finance-admin-home"
import { useMarketingAdminHome } from "./use-marketing-admin-home"
import { useSuperAdminHome } from "./use-super-admin-home"
import { useSupportAdminHome } from "./use-support-admin-home"

export type { RoleHomeState } from "./shared"

/** Live data for each workspace's home page, for the header's date range. */
export const ROLE_HOME_HOOKS: Record<
  WorkspaceRoleId,
  (range: AnalyticsRangeKey) => RoleHomeState
> = {
  "super-admin": useSuperAdminHome,
  "content-admin": useContentAdminHome,
  "marketing-admin": useMarketingAdminHome,
  "finance-admin": useFinanceAdminHome,
  "support-admin": useSupportAdminHome,
}

/**
 * Homes with numbers for a period (views, coins, payouts, impressions). The
 * others only show live counts and queues, so they get no date filter.
 */
export const ROLE_HOME_HAS_DATE_RANGE: Record<WorkspaceRoleId, boolean> = {
  "super-admin": true,
  "content-admin": false,
  "marketing-admin": true,
  "finance-admin": true,
  "support-admin": false,
}
