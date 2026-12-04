import { FolderKanban, Home, ShieldCheck, UserPlus, Users } from "lucide-react"
import type { WorkspaceConfig } from "../../types"
import { DEMO_USER, OPERATIONS_ITEMS } from "../shared"

export const SUPPORT_ADMIN: WorkspaceConfig = {
  id: "support-admin",
  name: "Customer Support",
  user: DEMO_USER,
  picker: {
    title: "Moderation + Customer Support",
    description:
      "Triage flagged content, resolve user tickets, and keep the community safe.",
    icon: ShieldCheck,
    tone: "danger",
  },
  navGroups: [
    {
      label: "Overview",
      items: [{ key: "home", label: "Home", icon: Home }],
    },
    {
      label: "Users & Content",
      items: [
        { key: "creators", label: "Creators", icon: Users },
        { key: "onboarding", label: "Onboarding", icon: UserPlus },
        { key: "projects", label: "Projects", icon: FolderKanban },
        { key: "moderation", label: "Moderation", icon: ShieldCheck },
      ],
    },
    { label: "Operations", items: OPERATIONS_ITEMS },
  ],
}
