import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { Calendar, CalendarClock, CalendarX, Loader2 } from "lucide-react"
import { useRef, useState } from "react"
import { SettingsModalShell } from "@/features/settings/components/settings-modal-shell"
import { toast, toastMutationError } from "@/lib/toast"
import { FROSTED_CARD_CLASS } from "../../constants/frosted-card"
import {
  useCancelProjectSchedule,
  useRescheduleProject,
} from "../../hooks/use-project"
import {
  formatGoLive,
  goLiveInputBounds,
  localTimeZoneName,
  openPicker,
  parseLocalDateTime,
  toLocalDateTimeValue,
  validateGoLive,
} from "../../lib/go-live"
import type { ProjectDetail } from "../../types"

interface ProjectScheduleBannerProps {
  project: ProjectDetail
}

/**
 * Shown while a scheduled release hasn't gone live: the go-live time plus
 * Reschedule and Cancel actions.
 */
export function ProjectScheduleBanner({ project }: ProjectScheduleBannerProps) {
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  if (!project.scheduleEditable || !project.scheduledPublishAt) return null

  const goLive = new Date(project.scheduledPublishAt)
  const approved = project.status === "scheduled"
  const passed = goLive.getTime() <= Date.now()

  const detail = approved
    ? passed
      ? "Approved. Going live now."
      : "Approved and waiting to go live."
    : passed
      ? "The go-live time has passed, so it goes live as soon as it's approved."
      : "Goes live at this time if it has cleared review by then."

  return (
    <>
      <div
        className={cn(
          FROSTED_CARD_CLASS,
          "flex flex-col gap-4 sm:flex-row sm:items-center"
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CalendarClock className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">
            Scheduled for {formatGoLive(goLive, { weekday: true })}
          </p>
          <p className="text-muted-foreground text-sm">{detail}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-xl"
            onClick={() => setCancelOpen(true)}
          >
            <CalendarX className="size-4" aria-hidden />
            Cancel schedule
          </Button>
          <Button
            type="button"
            className="h-10 rounded-xl"
            onClick={() => setRescheduleOpen(true)}
          >
            <CalendarClock className="size-4" aria-hidden />
            Reschedule
          </Button>
        </div>
      </div>

      {rescheduleOpen ? (
        <RescheduleDialog
          project={project}
          current={goLive}
          onClose={() => setRescheduleOpen(false)}
        />
      ) : null}
      {cancelOpen ? (
        <CancelScheduleDialog
          project={project}
          approved={approved}
          onClose={() => setCancelOpen(false)}
        />
      ) : null}
    </>
  )
}

function RescheduleDialog({
  project,
  current,
  onClose,
}: {
  project: ProjectDetail
  current: Date
  onClose: () => void
}) {
  const reschedule = useRescheduleProject(project.id)
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(() =>
    validateGoLive(current) == null ? toLocalDateTimeValue(current) : ""
  )
  const [touched, setTouched] = useState(false)
  const date = parseLocalDateTime(value)
  const error = validateGoLive(date)
  const showError = touched && error != null

  async function handleSave() {
    setTouched(true)
    if (validateGoLive(date) != null || !date) {
      inputRef.current?.focus()
      return
    }
    try {
      await reschedule.mutateAsync(date)
      toast.success(`Rescheduled for ${formatGoLive(date, { weekday: true })}.`)
      onClose()
    } catch (err) {
      toastMutationError(err, "Couldn't reschedule")
    }
  }

  return (
    <SettingsModalShell
      open
      onOpenChange={(open) => !open && onClose()}
      title="Reschedule release"
      description={`Pick a new go-live time for "${project.title}".`}
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={reschedule.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={reschedule.isPending}
          >
            {reschedule.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <CalendarClock className="size-4" aria-hidden />
            )}
            {reschedule.isPending ? "Saving…" : "Reschedule"}
          </Button>
        </div>
      }
    >
      <div className="space-y-2">
        <Label htmlFor="reschedule-datetime">Go-live date & time</Label>
        <div className="relative">
          <Input
            ref={inputRef}
            id="reschedule-datetime"
            type="datetime-local"
            value={value}
            {...goLiveInputBounds()}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => setTouched(true)}
            onClick={() => openPicker(inputRef.current)}
            aria-invalid={showError}
            aria-describedby="reschedule-hint"
            className="h-[52px] rounded-2xl bg-input-bg pr-11 text-base dark:bg-input-bg dark:[color-scheme:dark] [&::-webkit-calendar-picker-indicator]:hidden"
          />
          <button
            type="button"
            onClick={() => openPicker(inputRef.current)}
            className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-foreground hover:bg-muted"
            aria-label="Open date picker"
          >
            <Calendar className="size-4" aria-hidden />
          </button>
        </div>
        <p
          id="reschedule-hint"
          className={cn(
            "text-xs",
            showError ? "text-destructive" : "text-muted-foreground"
          )}
          role={showError ? "alert" : undefined}
        >
          {showError ? error : `Your local time (${localTimeZoneName()}).`}
        </p>
      </div>
    </SettingsModalShell>
  )
}

function CancelScheduleDialog({
  project,
  approved,
  onClose,
}: {
  project: ProjectDetail
  approved: boolean
  onClose: () => void
}) {
  const cancel = useCancelProjectSchedule(project.id)

  async function handleConfirm() {
    try {
      await cancel.mutateAsync()
      toast.success(
        "Scheduled release cancelled. The project is back in drafts."
      )
      onClose()
    } catch (err) {
      toastMutationError(err, "Couldn't cancel the schedule")
    }
  }

  return (
    <SettingsModalShell
      open
      onOpenChange={(open) => !open && onClose()}
      title="Cancel scheduled release?"
      description={`"${project.title}" won't go live and moves back to drafts.`}
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={cancel.isPending}
          >
            Keep schedule
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleConfirm()}
            disabled={cancel.isPending}
          >
            {cancel.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <CalendarX className="size-4" aria-hidden />
            )}
            {cancel.isPending ? "Cancelling…" : "Cancel release"}
          </Button>
        </div>
      }
    >
      <p className="text-muted-foreground text-sm">
        {approved
          ? "Its approval is cleared. To release it later, submit it again from the upload flow; it may need another review."
          : "It's withdrawn from review. To release it later, submit it again from the upload flow."}{" "}
        Episodes, media and settings are kept.
      </p>
    </SettingsModalShell>
  )
}
