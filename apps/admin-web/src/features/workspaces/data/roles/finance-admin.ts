import {
  Banknote,
  CreditCard,
  FolderKanban,
  Home,
  Link,
  Megaphone,
  Split,
  Users,
  Wallet,
} from "lucide-react"
import type { WorkspaceConfig } from "../../types"
import { ANALYTICS_ITEM, DEMO_USER, OPERATIONS_ITEMS } from "../shared"

export const FINANCE_ADMIN: WorkspaceConfig = {
  id: "finance-admin",
  name: "Finance Admin",
  user: DEMO_USER,
  picker: {
    title: "Finance Admin",
    description:
      "Oversee subscriptions, coin economy, revenue splits, and creator payouts.",
    icon: Wallet,
    tone: "info",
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
        { key: "coin-economy", label: "Coin Economy", icon: Link },
        { key: "payouts", label: "Payouts", icon: Banknote },
        { key: "revenue-split", label: "Revenue Split", icon: Split },
        { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
        { key: "promotions", label: "Promotions", icon: Megaphone },
      ],
    },
    { label: "Operations", items: OPERATIONS_ITEMS },
  ],
}
