import { ROLE_HOME_HOOKS, type RoleHomeState } from "../../hooks/role-home"
import type { WorkspaceConfig } from "../../types"
import { HomePageSkeleton } from "../page-skeletons"
import { MetricCardsRow } from "./metric-cards-row"
import { PrimaryPanelCard } from "./primary-panel-card"
import { SideCard } from "./side-card"
import { WelcomeHeader } from "./welcome-header"

interface HomePageProps {
  config: WorkspaceConfig
}

export function HomePage({ config }: HomePageProps) {
  // Each role loads different data; remount when the role changes so the
  // hook order stays fixed for the life of the component.
  return <RoleHome key={config.id} useRoleHome={ROLE_HOME_HOOKS[config.id]} />
}

function RoleHome({ useRoleHome }: { useRoleHome: () => RoleHomeState }) {
  const { home, isPending } = useRoleHome()

  return (
    <div className="space-y-6 p-4 sm:space-y-8 sm:p-6 lg:p-8">
      <WelcomeHeader />
      {isPending ? (
        <HomePageSkeleton />
      ) : (
        <>
          <MetricCardsRow metrics={home.metrics} />
          <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
            <div className="lg:col-span-2">
              <PrimaryPanelCard panel={home.primary} />
            </div>
            <div className="space-y-4">
              {home.side.map((card) => (
                <SideCard key={card.title} card={card} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
