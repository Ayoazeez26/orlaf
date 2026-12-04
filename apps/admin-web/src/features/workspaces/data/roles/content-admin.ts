import {
  Film,
  FolderKanban,
  Home,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react"
import type { WorkspaceConfig } from "../../types"
import { ANALYTICS_ITEM, DEMO_USER, OPERATIONS_ITEMS } from "../shared"

export const CONTENT_ADMIN: WorkspaceConfig = {
  id: "content-admin",
  name: "Content Admin",
  user: DEMO_USER,
  picker: {
    title: "Content Admin",
    description:
      "Manage creators, projects, onboarding, homepage curation, and moderation.",
    icon: Film,
    tone: "positive",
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
        { key: "onboarding", label: "Onboarding", icon: UserPlus },
        { key: "projects", label: "Projects", icon: FolderKanban },
        { key: "discovery", label: "Discovery", icon: Sparkles },
        { key: "moderation", label: "Moderation", icon: ShieldCheck },
      ],
    },
    { label: "Operations", items: OPERATIONS_ITEMS },
  ],
}
