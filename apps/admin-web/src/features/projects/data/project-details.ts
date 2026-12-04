import type { Project } from "../types"

export function formatProjectViews(views: number | null): string {
  if (views == null) return "—"
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
  }
  if (views >= 1_000) {
    return `${Math.round(views / 1_000)}K`
  }
  return views.toLocaleString()
}

export function projectSubtitle(
  project: Pick<Project, "genre" | "language" | "episodeCount"> &
    Partial<Pick<Project, "publishStatus" | "scheduledPublishAt">>
): string {
  const base = `${project.genre} • ${project.language} • ${project.episodeCount} episodes`
  if (project.scheduledPublishAt && project.publishStatus !== "published") {
    return `${base} • Goes live ${formatGoLive(project.scheduledPublishAt)}`
  }
  return base
}

function formatGoLive(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}
