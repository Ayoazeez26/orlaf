/** Mirrors the API's limits on a scheduled go-live time. */
export const MIN_SCHEDULE_LEAD_MS = 5 * 60_000
export const MAX_SCHEDULE_AHEAD_MS = 365 * 24 * 60 * 60_000

/** Parses a `datetime-local` value ("YYYY-MM-DDTHH:mm") as local time. */
export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Formats a date as a `datetime-local` value in local time. */
export function toLocalDateTimeValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function goLiveInputBounds(now = Date.now()) {
  return {
    min: toLocalDateTimeValue(new Date(now + MIN_SCHEDULE_LEAD_MS)),
    max: toLocalDateTimeValue(new Date(now + MAX_SCHEDULE_AHEAD_MS)),
  }
}

export function validateGoLive(date: Date | null): string | null {
  if (!date) return "Pick a date and time to go live."
  const now = Date.now()
  if (date.getTime() < now + MIN_SCHEDULE_LEAD_MS) {
    return "Pick a time at least 5 minutes from now."
  }
  if (date.getTime() > now + MAX_SCHEDULE_AHEAD_MS) {
    return "Pick a time within the next 12 months."
  }
  return null
}

export function formatGoLive(
  date: Date,
  options: { weekday?: boolean } = {}
): string {
  return date.toLocaleString(undefined, {
    ...(options.weekday && { weekday: "short" as const }),
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function localTimeZoneName(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "device time"
}

/** Opens the native picker, falling back to focus where it isn't allowed. */
export function openPicker(input: HTMLInputElement | null) {
  if (!input) return
  try {
    input.showPicker()
  } catch {
    input.focus()
  }
}
