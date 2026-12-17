import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { Building2, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { FROSTED_CARD_SURFACE_CLASS } from "@/features/projects/constants/frosted-card"
import { ConfirmDeleteDialog } from "@/features/settings/components/confirm-delete-dialog"
import {
  useCreatePayoutAccount,
  useDeletePayoutAccount,
} from "../../hooks/use-revenue-dashboard"
import type { BankAccount } from "../../types"
import { AddBankAccountDialog } from "./add-bank-account-dialog"

interface BankAccountsCardProps {
  accounts: BankAccount[]
  title?: string
  description?: string
  addButtonLabel?: string
  className?: string
}

export function BankAccountsCard({
  accounts,
  title = "Bank Accounts",
  description = "Add and manage your bank accounts for payouts",
  addButtonLabel = "Add New Account",
  className,
}: BankAccountsCardProps) {
  const createAccount = useCreatePayoutAccount()
  const deleteAccount = useDeletePayoutAccount()
  const [addOpen, setAddOpen] = useState(false)
  const [accountToDelete, setAccountToDelete] = useState<BankAccount | null>(
    null
  )

  return (
    <>
      <Card className={cn(FROSTED_CARD_SURFACE_CLASS, "py-6", className)}>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
          <div>
            <p className="font-semibold text-foreground">{title}</p>
            <p className="mt-1 text-muted-foreground text-sm">{description}</p>
          </div>
          <Button
            type="button"
            className="w-full shrink-0 gap-1.5 sm:w-auto"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="size-4" aria-hidden />
            {addButtonLabel}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {accounts.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No bank accounts yet. Add one to receive payouts.
            </p>
          ) : null}
          {accounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-payout-account-row-bg p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-payout-accent-muted">
                  <Building2
                    className="size-5 text-primary"
                    strokeWidth={2}
                    aria-hidden
                  />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground text-sm">
                      {account.bankName} ••••{account.last4}
                    </p>
                    {account.isPrimary ? (
                      <Badge className="border-0 bg-primary-gradient pb-1 text-[10px] text-primary-foreground hover:bg-primary">
                        Primary
                      </Badge>
                    ) : null}
                    {!account.transfersEnabled ? (
                      <Badge
                        variant="outline"
                        className="text-[10px] text-amber-600"
                        title="Saved before automatic payouts. Delete it and add it again."
                      >
                        Re-add to get paid
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {account.holderName}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Delete ${account.bankName}`}
                  onClick={() => setAccountToDelete(account)}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <AddBankAccountDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        isPending={createAccount.isPending}
        onSubmit={async (values) => {
          await createAccount.mutateAsync(values)
        }}
      />

      <ConfirmDeleteDialog
        open={accountToDelete != null}
        onOpenChange={(open) => {
          if (!open) setAccountToDelete(null)
        }}
        title="Delete bank account?"
        description={
          accountToDelete
            ? `Remove ${accountToDelete.bankName} ••••${accountToDelete.last4} from payouts?`
            : ""
        }
        isPending={deleteAccount.isPending}
        onConfirm={async () => {
          if (!accountToDelete) return
          await deleteAccount.mutateAsync(accountToDelete.id)
          setAccountToDelete(null)
        }}
      />
    </>
  )
}
