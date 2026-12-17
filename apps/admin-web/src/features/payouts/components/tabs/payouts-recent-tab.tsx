import { Card, CardContent } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { useMemo, useState } from "react"
import { FROSTED_CARD_SURFACE_CLASS } from "@/features/workspaces/lib/frosted-card"
import { toast, toastMutationError } from "@/lib/toast"
import {
  useAdminPayouts,
  useApproveAdminPayout,
  useDisburseAdminPayout,
  useMarkAdminPayoutPaid,
  useRejectAdminPayout,
  useSyncAdminPayout,
} from "../../api/payouts-hooks"
import type { Payout, PayoutFilter } from "../../types"
import { ApprovePayoutDialog } from "../dialogs/approve-payout-dialog"
import {
  type PayoutAction,
  PayoutActionDialog,
} from "../dialogs/payout-action-dialog"
import { PayoutsTable } from "../payouts-table"
import { PayoutsToolbar } from "../payouts-toolbar"

function matchesFilter(payout: Payout, filter: PayoutFilter) {
  if (filter === "all") return true
  return payout.status === filter
}

export function PayoutsRecentTab() {
  const { data } = useAdminPayouts()
  const approvePayout = useApproveAdminPayout()
  const markPaid = useMarkAdminPayoutPaid()
  const disburse = useDisburseAdminPayout()
  const sync = useSyncAdminPayout()
  const reject = useRejectAdminPayout()
  const [actionTarget, setActionTarget] = useState<{
    action: PayoutAction
    payout: Payout
  } | null>(null)
  const busyId =
    (disburse.isPending && disburse.variables) ||
    (sync.isPending && sync.variables) ||
    (markPaid.isPending && markPaid.variables) ||
    (reject.isPending && reject.variables?.payoutId) ||
    null
  const payouts = data?.items ?? []
  const [activeFilter, setActiveFilter] = useState<PayoutFilter>("all")
  const [search, setSearch] = useState("")
  const [approvingPayout, setApprovingPayout] = useState<Payout | null>(null)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return payouts.filter((payout) => {
      if (!matchesFilter(payout, activeFilter)) return false
      if (query) {
        const haystack =
          `${payout.reference} ${payout.creatorName} ${payout.creatorEmail} ${payout.method}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [activeFilter, payouts, search])

  return (
    <>
      <Card className={cn(FROSTED_CARD_SURFACE_CLASS, "py-6")}>
        <CardContent className="flex flex-col gap-5 px-4 sm:px-6">
          <PayoutsToolbar
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            search={search}
            onSearchChange={setSearch}
          />
          <PayoutsTable
            payouts={filtered}
            busyId={busyId}
            onApprove={setApprovingPayout}
            onMarkPaid={(payout) => {
              const ok = window.confirm(
                `Mark ${payout.reference} as paid? Only do this if the money was already sent outside Paystack.`
              )
              if (!ok) return
              markPaid.mutate(payout.id, {
                onSuccess: () =>
                  toast.success(`${payout.reference} marked paid`),
                onError: (error) =>
                  toastMutationError(error, "Unable to mark payout paid"),
              })
            }}
            onSend={(payout) => setActionTarget({ action: "send", payout })}
            onReject={(payout) => setActionTarget({ action: "reject", payout })}
            onSync={(payout) =>
              sync.mutate(payout.id, {
                onSuccess: (result) =>
                  toast.info(
                    result.message ?? `${payout.reference} is ${result.status}`
                  ),
                onError: (error) =>
                  toastMutationError(error, "Unable to check payout status"),
              })
            }
          />
        </CardContent>
      </Card>

      <PayoutActionDialog
        action={actionTarget?.action ?? null}
        payout={actionTarget?.payout ?? null}
        isPending={disburse.isPending || reject.isPending}
        onOpenChange={(open) => {
          if (!open) setActionTarget(null)
        }}
        onConfirm={(reason) => {
          if (!actionTarget) return
          const { action, payout } = actionTarget
          if (action === "send") {
            disburse.mutate(payout.id, {
              onSuccess: (result) => {
                setActionTarget(null)
                if (result.status === "paid") {
                  toast.success(`${payout.reference} paid`)
                } else {
                  toast.info(result.message ?? "Sent to Paystack")
                }
              },
              onError: (error) => {
                setActionTarget(null)
                toastMutationError(error, "Paystack could not send this payout")
              },
            })
            return
          }
          reject.mutate(
            { payoutId: payout.id, reason },
            {
              onSuccess: () => {
                setActionTarget(null)
                toast.success(`${payout.reference} rejected`)
              },
              onError: (error) =>
                toastMutationError(error, "Unable to reject payout"),
            }
          )
        }}
      />

      <ApprovePayoutDialog
        open={approvingPayout !== null}
        onOpenChange={(open) => {
          if (!open) setApprovingPayout(null)
        }}
        payout={approvingPayout}
        onConfirm={(scheduledFor, internalNote) => {
          if (!approvingPayout) return
          approvePayout.mutate({
            payoutId: approvingPayout.id,
            body: {
              scheduled_for: scheduledFor,
              internal_note: internalNote,
            },
          })
        }}
      />
    </>
  )
}
