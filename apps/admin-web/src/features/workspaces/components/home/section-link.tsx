import { Link, useParams } from "@tanstack/react-router"
import type { ReactNode } from "react"
import {
  DEDICATED_NAV_ROUTES,
  type DedicatedNavKey,
} from "../../lib/nav-routes"

interface SectionLinkProps {
  to: DedicatedNavKey
  className?: string
  children: ReactNode
}

/** Links to a section of the workspace the user is currently in. */
export function SectionLink({ to, className, children }: SectionLinkProps) {
  const { role } = useParams({ from: "/workspace/$role" })

  return (
    <Link to={DEDICATED_NAV_ROUTES[to]} params={{ role }} className={className}>
      {children}
    </Link>
  )
}
