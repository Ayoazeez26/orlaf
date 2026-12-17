import { Button } from "@workspace/ui/components/button"
import { CheckCircle2, Receipt, RefreshCw, Send } from "lucide-react"
import { formatNaira } from "../lib/format-naira"
import type { Payout } from "../types"
import { PayoutStatusBadge } from "./payout-badges"

interface PayoutsTableProps {
  payouts: Payout[]
  onApprove?: (payout: Payout) => void
  onMarkPaid?: (payout: Payout) => void
  onSend?: (payout: Payout) => void
  onSync?: (payout: Payout) => void
  onReject?: (payout: Payout) => void
  /** Payout with a request in flight; its buttons are disabled. */
  busyId?: string | null
}

const HEAD_CLASS =
  "px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wide"

export function PayoutsTable({
  payouts,
  onApprove,
  onMarkPaid,
  onSend,
  onSync,
  onReject,
  busyId,
}: PayoutsTableProps) {
  if (payouts.length === 0) {
    return (
      <div className="flex min-h-40 items-center justify-center p-6 text-center text-muted-foreground text-sm">
        No payouts match your filters.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-border border-b">
            <th className={HEAD_CLASS}>Reference</th>
            <th className={HEAD_CLASS}>Creator</th>
            <th className={HEAD_CLASS}>Cycle</th>
            <th className={HEAD_CLASS}>Amount</th>
            <th className={HEAD_CLASS}>Method</th>
            <th className={HEAD_CLASS}>Status</th>
            <th className={HEAD_CLASS}>Date</th>
            <th className={HEAD_CLASS}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payouts.map((payout) => (
            <tr
              key={payout.id}
              className="border-border/60 border-b transition-colors last:border-0 hover:bg-muted/40"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground">
                    <Receipt className="size-4" aria-hidden />
                  </span>
                  <span className="font-medium text-foreground">
                    {payout.reference}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">
                    {payout.creatorName}
                  </p>
                  <p className="truncate text-muted-foreground text-xs">
                    {payout.creatorEmail}
                  </p>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {payout.cycle}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground tabular-nums">
                {formatNaira(payout.amount)}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {payout.method}
              </td>
              <td className="px-4 py-3">
                <PayoutStatusBadge status={payout.status} />
                {payout.failureReason &&
                (payout.status === "failed" ||
                  payout.status === "scheduled") ? (
                  <p className="mt-1 max-w-48 text-muted-foreground text-xs">
                    {payout.failureReason}
                  </p>
                ) : null}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {payout.date}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {payout.status === "pending" && onApprove ? (
                    <Button
                      type="button"
                      size="sm"
                      className="gap-1.5"
                      disabled={busyId === payout.id}
                      onClick={() => onApprove(payout)}
                    >
                      <CheckCircle2 className="size-3.5" aria-hidden />
                      Approve
                    </Button>
                  ) : null}
                  {payout.status === "scheduled" &&
                  payout.transfersEnabled &&
                  onSend ? (
                    <Button
                      type="button"
                      size="sm"
                      className="gap-1.5"
                      disabled={busyId === payout.id}
                      onClick={() => onSend(payout)}
                    >
                      <Send className="size-3.5" aria-hidden />
                      Send via Paystack
                    </Button>
                  ) : null}
                  {payout.status === "scheduled" && onMarkPaid ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyId === payout.id}
                      title="Use only if you paid this outside Paystack"
                      onClick={() => onMarkPaid(payout)}
                    >
                      {payout.transfersEnabled ? "Paid manually" : "Mark paid"}
                    </Button>
                  ) : null}
                  {payout.status === "processing" && onSync ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={busyId === payout.id}
                      onClick={() => onSync(payout)}
                    >
                      <RefreshCw className="size-3.5" aria-hidden />
                      Check status
                    </Button>
                  ) : null}
                  {(payout.status === "pending" ||
                    payout.status === "scheduled") &&
                  onReject ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={busyId === payout.id}
                      onClick={() => onReject(payout)}
                    >
                      Reject
                    </Button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
