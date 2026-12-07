import { Outlet } from "@tanstack/react-router"
import { useAuth } from "@/features/auth/auth-context"
import { useApplyCreatorPreferences } from "@/features/settings/hooks/use-apply-creator-preferences"
import { UploadTray } from "@/features/uploads/components/upload-tray"
import { useSessionAccountState } from "../../hooks/use-session-account-state"
import { DashboardMobileHeader } from "./dashboard-mobile-header"
import { DashboardSidebar } from "./dashboard-sidebar"
import { PendingApprovalBanner } from "./pending-approval-banner"

export function DashboardLayout() {
  useApplyCreatorPreferences()
  useSessionAccountState()
  const { session } = useAuth()
  const showPendingBanner = session?.account_state === "pending_approval"

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background lg:flex-row">
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <DashboardMobileHeader />
        {showPendingBanner ? <PendingApprovalBanner /> : null}
        {/* relative: absolutely positioned descendants (e.g. sr-only file
            inputs) must be positioned inside this scroller. Without it they
            resolve against the page, sit below the viewport and give the
            document a second, mostly blank scrollbar. */}
        <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
      <UploadTray />
    </div>
  )
}
