import { CreditCard, FolderKanban, Home, Megaphone, Users } from "lucide-react"
import type { WorkspaceConfig } from "../../types"
import { ANALYTICS_ITEM, DEMO_USER, OPERATIONS_ITEMS } from "../shared"

export const MARKETING_ADMIN: WorkspaceConfig = {
  id: "marketing-admin",
  name: "Marketing Admin",
  user: DEMO_USER,
  picker: {
    title: "Marketing / Promotions Admin",
    description:
      "Run promotions & ads, curate homepage placements, and track campaign performance.",
    icon: Megaphone,
    tone: "warning",
  },
  navGroups: [
    {
      label: "Overview",
      items: [{ key: "home", label: "Home", icon: Home }, ANALYTICS_ITEM],
    },
    {
      label: "Users & Content",
      items: [
        { key: "creators", label: "Creators", icon: Users },
        { key: "projects", label: "Projects", icon: FolderKanban },
      ],
    },
    {
      label: "Monetization",
      items: [
        { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
        { key: "promotions", label: "Promotions", icon: Megaphone },
      ],
    },
    { label: "Operations", items: OPERATIONS_ITEMS },
  ],
}
