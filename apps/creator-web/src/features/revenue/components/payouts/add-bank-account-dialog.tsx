import type { CreateCreatorPayoutAccountRequest } from "@sable/contracts"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { CheckCircle2, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { SettingsModalShell } from "@/features/settings/components/settings-modal-shell"
import {
  usePayoutBanks,
  useResolvePayoutAccount,
} from "../../hooks/use-revenue-dashboard"

interface AddBankAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: CreateCreatorPayoutAccountRequest) => Promise<void>
  isPending?: boolean
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback
}

export function AddBankAccountDialog({
  open,
  onOpenChange,
  onSubmit,
  isPending = false,
}: AddBankAccountDialogProps) {
  const [bankCode, setBankCode] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [submitError, setSubmitError] = useState<string | null>(null)

  const banks = usePayoutBanks(open)
  const resolved = useResolvePayoutAccount(bankCode, accountNumber)
  const accountName = resolved.data?.account_name

  useEffect(() => {
    if (open) {
      setBankCode("")
      setAccountNumber("")
      setSubmitError(null)
    }
  }, [open])

  const canSubmit = !isPending && Boolean(accountName) && !resolved.isFetching

  return (
    <SettingsModalShell
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next)
      }}
      title="Add bank account"
      description="Payouts are sent through Paystack. We check the account with your bank and keep only the last 4 digits."
      footer={
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canSubmit}
            onClick={async () => {
              setSubmitError(null)
              try {
                await onSubmit({
                  bank_code: bankCode,
                  account_number: accountNumber,
                })
                onOpenChange(false)
              } catch (error) {
                setSubmitError(
                  errorMessage(error, "We couldn't add this account.")
                )
              }
            }}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Saving…
              </>
            ) : (
              "Add account"
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="bank-code">Bank</Label>
          <Select
            value={bankCode}
            onValueChange={setBankCode}
            disabled={banks.isLoading || banks.isError}
          >
            <SelectTrigger id="bank-code" className="w-full">
              <SelectValue
                placeholder={
                  banks.isLoading ? "Loading banks…" : "Choose your bank"
                }
              />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {(banks.data ?? []).map((bank) => (
                <SelectItem key={bank.code} value={bank.code}>
                  {bank.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {banks.isError ? (
            <p className="text-destructive text-sm">
              {errorMessage(banks.error, "We couldn't load the bank list.")}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="account-number">Account number</Label>
          <Input
            id="account-number"
            value={accountNumber}
            onChange={(event) =>
              setAccountNumber(
                event.target.value.replace(/\D/g, "").slice(0, 10)
              )
            }
            placeholder="10-digit account number"
            inputMode="numeric"
            autoComplete="off"
          />
        </div>
        <div className="min-h-6 text-sm" aria-live="polite">
          {resolved.isFetching ? (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Checking account…
            </span>
          ) : accountName ? (
            <span className="flex items-center gap-2 font-medium text-foreground">
              <CheckCircle2 className="size-4 text-primary" aria-hidden />
              {accountName}
            </span>
          ) : resolved.isError ? (
            <span className="text-destructive">
              {errorMessage(resolved.error, "We couldn't verify this account.")}
            </span>
          ) : null}
        </div>
        {submitError ? (
          <p className="text-destructive text-sm">{submitError}</p>
        ) : null}
      </div>
    </SettingsModalShell>
  )
}
