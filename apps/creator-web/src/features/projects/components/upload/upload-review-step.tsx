import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Progress } from "@workspace/ui/components/progress"
import { cn } from "@workspace/ui/lib/utils"
import {
  Calendar,
  CalendarClock,
  Check,
  Circle,
  Clapperboard,
  FileText,
  Rocket,
  Save,
  Users,
  X,
} from "lucide-react"
import { useRef, useState } from "react"
import { FROSTED_CARD_SURFACE_CLASS } from "../../constants/frosted-card"
import { projectKeys } from "../../data/query-keys"
import { useMediaUploadPipeline } from "../../hooks/use-media-upload-pipeline"
import { useSaveUploadDraft } from "../../hooks/use-save-upload-draft"
import { formatCoinAccessLabel } from "../../lib/coin-price"
import { getSubmitBlocker } from "../../lib/episode-step-ready"
import { formatUploadGenres } from "../../lib/format-upload-genres"
import {
  formatGoLive,
  goLiveInputBounds,
  localTimeZoneName,
  openPicker,
  parseLocalDateTime,
  validateGoLive,
} from "../../lib/go-live"
import type { UploadEpisodeDraft, UploadWizardState } from "../../types"
import { useUploadWizard } from "../../upload/upload-wizard-context"
import { UploadReviewStepNav } from "./upload-step-nav"

interface UploadReviewStepProps {
  onBack: () => void
}

type ScheduleMode = "immediate" | "later"

export function UploadReviewStep({ onBack }: UploadReviewStepProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { state, dispatch } = useUploadWizard()
  const saveDraft = useSaveUploadDraft()
  const { publish, isPublishing, progress } = useMediaUploadPipeline()
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>("immediate")
  const [goLiveAt, setGoLiveAt] = useState("")
  const [goLiveTouched, setGoLiveTouched] = useState(false)
  const goLiveInputRef = useRef<HTMLInputElement>(null)
  const isScheduling = scheduleMode === "later"
  const goLiveDate = parseLocalDateTime(goLiveAt)
  const goLiveError = isScheduling ? validateGoLive(goLiveDate) : null

  const displayTitle = state.title.trim() || "Untitled"
  const seriesTitle = state.title.trim() || "—"
  const isFilm = state.projectType === "short-film"
  const projectTypeLabel = isFilm ? "Short film" : "Short series"
  const accessLabel = state.access === "coins" ? "Coin-gated" : "Free"
  const genresLabel = formatUploadGenres(state.genres) || "—"
  const subtitlesLabel =
    state.subtitleTracks.length > 0 ? state.subtitleTracks.join(", ") : "—"
  const castNames = namedPeople(state.cast)
  const crewNames = namedPeople(state.crew)
  const posterReady = Boolean(
    state.poster?.status === "ready" || state.poster?.remoteUrl
  )
  const trailerReady = Boolean(
    state.trailer?.status === "ready" || state.trailerUrl
  )
  const posterTrailerLabel = [
    posterReady ? "Poster ready" : "No poster",
    trailerReady ? "Trailer ready" : "No trailer",
  ].join(" · ")

  const checklist = [
    { id: "title", label: "Title", done: state.title.trim().length > 0 },
    {
      id: "genre",
      label: "At least one genre",
      done: state.genres.length > 0,
    },
    { id: "poster", label: "Film poster", done: posterReady },
    {
      id: "episode",
      label: isFilm ? "Film video" : "At least one episode video",
      done: state.episodes.some(
        (episode) =>
          episode.media != null &&
          episode.media.status !== "failed" &&
          episode.media.status !== "idle"
      ),
    },
  ] as const

  const checklistComplete = checklist.every((item) => item.done)
  const submitBlocker = getSubmitBlocker(state)
  const canSubmit =
    state.seriesId != null && checklistComplete && submitBlocker == null

  async function handleSubmit() {
    if (isScheduling) {
      setGoLiveTouched(true)
      // Re-check against the clock now: the page may have sat open a while.
      if (validateGoLive(goLiveDate) != null) {
        goLiveInputRef.current?.focus()
        return
      }
    }
    try {
      await publish(state, {
        scheduledPublishAt: isScheduling ? goLiveDate : null,
      })
      queryClient.invalidateQueries({ queryKey: projectKeys.list() })
      dispatch({ type: "RESET" })
      navigate({ to: "/dashboard/projects" })
    } catch {
      // Error toast is shown in the publish hook
    }
  }

  return (
    <div className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div className="w-full min-w-0 max-w-[740px] space-y-6">
        <ReviewSectionCard
          icon={FileText}
          title={isFilm ? "Film Info" : "Series Info"}
        >
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <DetailRow label="Title" value={seriesTitle} />
            <DetailRow label="Type" value={projectTypeLabel} />
            <DetailRow label="Primary language" value={state.language || "—"} />
            <DetailRow label="Subtitles" value={subtitlesLabel} />
            <DetailRow label="Genres" value={genresLabel} />
            <DetailRow label="Access" value={accessLabel} />
            <DetailRow
              label="AI vertical conversion"
              value={state.aiConversionEnabled ? "Enabled" : "Disabled"}
            />
            <DetailRow label="Poster / Trailer" value={posterTrailerLabel} />
          </dl>
        </ReviewSectionCard>

        <ReviewSectionCard icon={Users} title="Cast & Crew">
          <div className="grid gap-6 sm:grid-cols-2">
            <PeopleColumn label="Cast" names={castNames} />
            <PeopleColumn label="Crew" names={crewNames} />
          </div>
        </ReviewSectionCard>

        <ReviewSectionCard
          icon={Clapperboard}
          title={isFilm ? "Film" : `Episodes (${state.episodes.length})`}
        >
          <ul className="space-y-2">
            {state.episodes.map((episode, index) => (
              <EpisodeReviewRow
                key={episode.id}
                episode={episode}
                index={index}
                filmTitle={isFilm ? displayTitle : undefined}
              />
            ))}
          </ul>
        </ReviewSectionCard>

        <ReviewSectionCard
          icon={Calendar}
          title="Schedule"
          subtitle="Publish immediately after review, or pick a go-live date."
        >
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <ScheduleOption
                selected={scheduleMode === "immediate"}
                title="Publish immediately"
                description="Goes live as soon as it clears review."
                onSelect={() => setScheduleMode("immediate")}
              />
              <ScheduleOption
                selected={scheduleMode === "later"}
                title="Schedule for later"
                description="Pick a date and time to go live."
                onSelect={() => setScheduleMode("later")}
              />
            </div>

            {isScheduling ? (
              <div className="space-y-2">
                <Label htmlFor="go-live-datetime">Go-live date & time</Label>
                <div className="relative">
                  <Input
                    ref={goLiveInputRef}
                    id="go-live-datetime"
                    type="datetime-local"
                    value={goLiveAt}
                    {...goLiveInputBounds()}
                    onChange={(e) => setGoLiveAt(e.target.value)}
                    onBlur={() => setGoLiveTouched(true)}
                    onClick={() => openPicker(goLiveInputRef.current)}
                    aria-invalid={goLiveTouched && goLiveError != null}
                    aria-describedby="go-live-hint"
                    className="h-[52px] rounded-2xl bg-input-bg pr-11 text-base dark:bg-input-bg dark:[color-scheme:dark] [&::-webkit-calendar-picker-indicator]:hidden"
                  />
                  <button
                    type="button"
                    onClick={() => openPicker(goLiveInputRef.current)}
                    className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-foreground hover:bg-muted"
                    aria-label="Open date picker"
                  >
                    <Calendar className="size-4" aria-hidden />
                  </button>
                </div>
                <p
                  id="go-live-hint"
                  className={cn(
                    "text-xs",
                    goLiveTouched && goLiveError
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                  role={goLiveTouched && goLiveError ? "alert" : undefined}
                >
                  {goLiveTouched && goLiveError
                    ? goLiveError
                    : `Your local time (${localTimeZoneName()}). If review finishes after this time, it goes live as soon as it's approved.`}
                </p>
              </div>
            ) : null}
          </div>
        </ReviewSectionCard>

        <UploadReviewStepNav
          onBack={onBack}
          backLabel={isFilm ? "Film" : "Episodes"}
          className="hidden xl:flex"
        />
      </div>

      <div className="flex flex-col gap-6">
        <Card className={cn(FROSTED_CARD_SURFACE_CLASS, "py-6")}>
          <CardContent className="space-y-5">
            <div className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Rocket className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-semibold text-foreground">
                  Ready to publish?
                </p>
                <p className="text-muted-foreground text-sm">
                  Everything looks good? Submit for a quality review before
                  going live.
                </p>
              </div>
            </div>

            <ul className="space-y-2.5">
              {checklist.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 text-foreground text-sm"
                >
                  {item.done ? (
                    <Check
                      className="size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                  ) : (
                    <X
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                  )}
                  <span className={cn(!item.done && "text-muted-foreground")}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>

            {isPublishing && progress ? (
              <div className="space-y-2">
                <p className="text-muted-foreground text-sm">
                  {progress.label}
                </p>
                <Progress value={progress.value * 100} />
              </div>
            ) : null}

            {checklistComplete && submitBlocker ? (
              <p className="text-muted-foreground text-sm" role="status">
                {submitBlocker}
              </p>
            ) : null}

            <div className="flex flex-col gap-2">
              <Button
                className="w-full"
                onClick={() => void handleSubmit()}
                disabled={isPublishing || !canSubmit}
              >
                {isScheduling ? (
                  <CalendarClock className="size-4" aria-hidden />
                ) : (
                  <Rocket className="size-4" aria-hidden />
                )}
                {isScheduling
                  ? isPublishing
                    ? "Scheduling…"
                    : "Schedule"
                  : isPublishing
                    ? "Submitting…"
                    : "Submit for review"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={saveDraft}
                disabled={isPublishing}
              >
                <Save className="size-4" aria-hidden />
                Save as draft
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className={cn(FROSTED_CARD_SURFACE_CLASS, "py-6")}>
          <CardContent className="space-y-4">
            <p className="font-semibold text-foreground">Summary</p>
            <dl className="space-y-3">
              <SummaryRow label="Project" value={displayTitle} />
              <SummaryRow label="Type" value={projectTypeLabel} />
              {!isFilm && (
                <SummaryRow
                  label="Episodes"
                  value={String(state.episodes.length)}
                />
              )}
              <SummaryRow label="Access" value={accessLabel} />
              <SummaryRow
                label="Go-live"
                value={
                  !isScheduling
                    ? "After review"
                    : goLiveDate
                      ? formatGoLive(goLiveDate)
                      : "Pick a time"
                }
              />
            </dl>
          </CardContent>
        </Card>

        <UploadReviewStepNav
          onBack={onBack}
          backLabel={isFilm ? "Film" : "Episodes"}
          className="xl:hidden"
        />
      </div>
    </div>
  )
}

function namedPeople(people: UploadWizardState["cast"]) {
  return people.map((person) => person.name.trim()).filter(Boolean)
}

function ReviewSectionCard({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <Card className={cn(FROSTED_CARD_SURFACE_CLASS, "py-6")}>
      <CardContent className="space-y-5">
        <div className="flex gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-semibold text-foreground">{title}</p>
            {subtitle ? (
              <p className="text-muted-foreground text-sm">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="mt-1 truncate font-medium text-foreground text-sm">
        {value}
      </dd>
    </div>
  )
}

function PeopleColumn({ label, names }: { label: string; names: string[] }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      {names.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {names.map((name) => (
            <li key={name} className="font-medium text-foreground text-sm">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground text-sm">None added.</p>
      )}
    </div>
  )
}

function ScheduleOption({
  selected,
  title,
  description,
  onSelect,
}: {
  selected: boolean
  title: string
  description: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative rounded-2xl border px-4 py-4 pr-12 text-left transition-colors",
        selected
          ? "border-primary bg-primary/5"
          : "border-border bg-background hover:border-primary/40"
      )}
    >
      <span className="absolute top-4 right-4">
        {selected ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3" strokeWidth={3} aria-hidden />
          </span>
        ) : (
          <Circle className="size-5 text-muted-foreground" aria-hidden />
        )}
      </span>
      <span className="block font-semibold text-foreground text-sm">
        {title}
      </span>
      <span className="mt-1 block text-muted-foreground text-xs">
        {description}
      </span>
    </button>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="truncate font-medium text-foreground">{value}</dd>
    </div>
  )
}

function EpisodeReviewRow({
  episode,
  index,
  filmTitle,
}: {
  episode: UploadEpisodeDraft
  index: number
  /** Set for a short film: its one video is shown under the film's title. */
  filmTitle?: string
}) {
  const hasVideo = episode.media?.status === "ready"
  const accessLabel =
    episode.access === "free"
      ? "Free"
      : episode.access === "premium"
        ? "Premium"
        : formatCoinAccessLabel(episode.coinPrice)

  return (
    <li className="flex items-center gap-3 rounded-xl bg-muted/40 px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary text-sm">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground text-sm">
          {filmTitle ?? (episode.title || `Episode ${index + 1}`)}
        </p>
        <p className="text-muted-foreground text-xs">
          {episode.duration || "—"} ·{" "}
          {hasVideo ? "Video ready" : "No video yet"}
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-1 font-medium text-[11px]",
          episode.access === "free"
            ? "bg-[#2BBB7126] text-[#002C0F] dark:text-emerald-300"
            : "bg-primary/10 text-primary"
        )}
      >
        {accessLabel}
      </span>
    </li>
  )
}
