import {
  Banknote,
  Bell,
  CreditCard,
  Crown,
  FolderKanban,
  Home,
  LifeBuoy,
  Link,
  Megaphone,
  MonitorPlay,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  Split,
  UserPlus,
  Users,
} from "lucide-react"
import type { WorkspaceConfig } from "../../types"
import { ANALYTICS_ITEM, DEMO_USER } from "../shared"

export const SUPER_ADMIN: WorkspaceConfig = {
  id: "super-admin",
  name: "Super Admin",
  user: DEMO_USER,
  picker: {
    title: "Super Admin",
    description:
      "Full platform oversight across every workspace, role, and policy.",
    icon: Crown,
    tone: "primary",
  },
  navGroups: [
    {
      label: "Overview",
      items: [{ key: "home", label: "Home", icon: Home }, ANALYTICS_ITEM],
    },
    {
      label: "Users & Content",
      items: [
        { key: "streamers", label: "Streamers", icon: MonitorPlay },
        { key: "creators", label: "Creators", icon: Users },
        { key: "onboarding", label: "Onboarding", icon: UserPlus },
        { key: "projects", label: "Projects", icon: FolderKanban },
        { key: "discovery", label: "Discovery", icon: Sparkles },
        { key: "moderation", label: "Moderation", icon: ShieldCheck },
      ],
    },
    {
      label: "Monetization",
      items: [
        { key: "coin-economy", label: "Coin Economy", icon: Link },
        { key: "payouts", label: "Payouts", icon: Banknote },
        { key: "revenue-split", label: "Revenue Split", icon: Split },
        { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
        { key: "promotions", label: "Promotions", icon: Megaphone },
      ],
    },
    {
      label: "Operations",
      items: [
        { key: "notifications", label: "Notifications", icon: Bell },
        { key: "audit-log", label: "Audit Log", icon: ScrollText },
        { key: "support", label: "Support", icon: LifeBuoy },
        { key: "settings", label: "Settings", icon: Settings },
      ],
    },
  ],
}
