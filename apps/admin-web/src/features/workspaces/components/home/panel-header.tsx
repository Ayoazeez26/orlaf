import { ArrowUpRight } from "lucide-react"
import type { DedicatedNavKey } from "../../lib/nav-routes"
import { SectionLink } from "./section-link"

interface PanelHeaderProps {
  title: string
  actionLabel?: string
  actionTo?: DedicatedNavKey
}

export function PanelHeader({
  title,
  actionLabel,
  actionTo,
}: PanelHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-semibold text-foreground text-lg tracking-tight">
        {title}
      </h2>
      {actionLabel && actionTo ? (
        <SectionLink
          to={actionTo}
          className="flex items-center gap-1 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground"
        >
          {actionLabel}
          <ArrowUpRight className="size-4" aria-hidden />
        </SectionLink>
      ) : null}
    </div>
  )
}
