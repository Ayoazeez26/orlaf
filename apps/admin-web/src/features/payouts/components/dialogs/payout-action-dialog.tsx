import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Loader2, Send, X, XCircle } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { formatNaira } from "../../lib/format-naira"
import type { Payout } from "../../types"
import { useModalShell } from "../use-modal-shell"

export type PayoutAction = "send" | "reject"

interface PayoutActionDialogProps {
  action: PayoutAction | null
  payout: Payout | null
  isPending?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (reason?: string) => void
}

const COPY: Record<
  PayoutAction,
  { title: string; description: string; confirm: string }
> = {
  send: {
    title: "Send payout via Paystack",
    description:
      "This transfers real money from the Paystack balance to the creator's bank. It cannot be undone from here.",
    confirm: "Send payout",
  },
  reject: {
    title: "Reject payout",
    description:
      "The amount goes back to the creator's available balance and they are notified.",
    confirm: "Reject payout",
  },
}

export function PayoutActionDialog({
  action,
  payout,
  isPending = false,
  onOpenChange,
  onConfirm,
}: PayoutActionDialogProps) {
  const open = action !== null && payout !== null
  const [reason, setReason] = useState("")
  // Locks the confirm button from the first click, before the mutation's own
  // pending state reaches us, so a fast double-click can't send twice.
  const submittedRef = useRef(false)
  const [submitted, setSubmitted] = useState(false)
  const busy = isPending || submitted

  // The dialog closes between payouts, so opening it starts fresh.
  useEffect(() => {
    if (!open) return
    setReason("")
    submittedRef.current = false
    setSubmitted(false)
  }, [open])

  // The request finished but the dialog is still open (it failed): allow a retry.
  useEffect(() => {
    if (!isPending) {
      submittedRef.current = false
      setSubmitted(false)
    }
  }, [isPending])

  useModalShell(open, (next) => {
    if (!busy) onOpenChange(next)
  })

  if (!open || !action || !payout) return null
  const copy = COPY[action]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        aria-label="Close dialog"
        onClick={() => !busy && onOpenChange(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payout-action-title"
        className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-border border-b px-6 py-5">
          <div>
            <h2
              id="payout-action-title"
              className="font-semibold text-foreground text-lg"
            >
              {copy.title}
            </h2>
            <p className="mt-1 text-muted-foreground text-sm">
              {copy.description}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={busy}
            onClick={() => onOpenChange(false)}
            aria-label="Close"
          >
            <X className="size-4" aria-hidden />
          </Button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-foreground text-sm">
                  {payout.creatorName}
                </p>
                <p className="text-muted-foreground text-sm">
                  {payout.creatorEmail}
                </p>
              </div>
              <p className="font-semibold text-foreground text-sm tabular-nums">
                {formatNaira(payout.amount)}
              </p>
            </div>
            <div className="mt-3 flex gap-4 text-muted-foreground text-xs">
              <span>{payout.reference}</span>
              <span>Bank — {payout.method}</span>
            </div>
          </div>

          {action === "reject" ? (
            <div className="space-y-2">
              <Label htmlFor="payout-reject-reason">
                Reason (shown to the creator)
              </Label>
              <Textarea
                id="payout-reject-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="e.g. Bank name does not match the creator's verified identity."
                rows={3}
              />
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-3 border-border border-t px-6 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={action === "reject" ? "destructive" : "default"}
            className="gap-2"
            disabled={busy}
            onClick={() => {
              if (submittedRef.current) return
              submittedRef.current = true
              setSubmitted(true)
              onConfirm(
                action === "reject" ? reason.trim() || undefined : undefined
              )
            }}
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : action === "reject" ? (
              <XCircle className="size-4" aria-hidden />
            ) : (
              <Send className="size-4" aria-hidden />
            )}
            {copy.confirm}
          </Button>
        </div>
      </div>
    </div>
  )
}
