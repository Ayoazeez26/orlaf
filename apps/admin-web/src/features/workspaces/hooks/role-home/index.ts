import type { WorkspaceRoleId } from "../../types"
import type { RoleHomeState } from "./shared"
import { useContentAdminHome } from "./use-content-admin-home"
import { useFinanceAdminHome } from "./use-finance-admin-home"
import { useMarketingAdminHome } from "./use-marketing-admin-home"
import { useSuperAdminHome } from "./use-super-admin-home"
import { useSupportAdminHome } from "./use-support-admin-home"

export type { RoleHomeState } from "./shared"

/** Live data for each workspace's home page. */
export const ROLE_HOME_HOOKS: Record<WorkspaceRoleId, () => RoleHomeState> = {
  "super-admin": useSuperAdminHome,
  "content-admin": useContentAdminHome,
  "marketing-admin": useMarketingAdminHome,
  "finance-admin": useFinanceAdminHome,
  "support-admin": useSupportAdminHome,
}
