import type { WorkspaceHome } from "../../types"

export interface RoleHomeState {
  home: WorkspaceHome
  /** True until the queries the page can't render without have loaded once. */
  isPending: boolean
}

/** Share of `count` in `total` as a whole percent (0 when total is 0). */
export function percentOf(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count.toLocaleString("en-NG")} ${count === 1 ? one : many}`
}

/** Kobo → compact naira, e.g. 1_240_000_00 → "₦1.2M". */
export function formatKoboCompact(amountMinor: number): string {
  return formatNairaCompact(amountMinor / 100)
}

export function formatNairaCompact(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000
    return `₦${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M`
  }
  if (amount >= 10_000) return `₦${Math.round(amount / 1000)}k`
  return `₦${Math.round(amount).toLocaleString("en-NG")}`
}
