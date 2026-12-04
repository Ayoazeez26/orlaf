import type {
  CreateEpisodeRequest,
  CreateSeriesRequest,
  CreateVideoUploadRequest,
  EpisodeCaptionsResponse,
  EpisodeStatus,
  ImageUploadUrlResponse,
  PublicGenre,
  PublishSeriesRequest,
  ReorderEpisodesRequest,
  RescheduleSeriesRequest,
  StudioEpisode,
  StudioSeries,
  TrailerStatusResponse,
  UpdateEpisodeRequest,
  UpdateSeriesRequest,
  UploadEpisodeCaptionsRequest,
  UploadUrlResponse,
} from "@sable/contracts"
import { apiRequest } from "@/lib/http-client"

function studioPath(path: string) {
  return `/api/v1/studio${path}`
}

export async function createSeries(
  body: CreateSeriesRequest
): Promise<StudioSeries> {
  return apiRequest<StudioSeries>(studioPath("/series"), {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export async function listSeries(status?: string): Promise<StudioSeries[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : ""
  return apiRequest<StudioSeries[]>(studioPath(`/series${query}`))
}

export async function getSeries(seriesId: string): Promise<StudioSeries> {
  return apiRequest<StudioSeries>(studioPath(`/series/${seriesId}`))
}

export async function updateSeries(
  seriesId: string,
  body: UpdateSeriesRequest
): Promise<StudioSeries> {
  return apiRequest<StudioSeries>(studioPath(`/series/${seriesId}`), {
    method: "PATCH",
    body: JSON.stringify(body),
  })
}

export async function publishSeries(
  seriesId: string,
  body: PublishSeriesRequest = {}
): Promise<StudioSeries> {
  return apiRequest<StudioSeries>(studioPath(`/series/${seriesId}/publish`), {
    method: "POST",
    body: JSON.stringify(body),
  })
}

/** Moves the go-live time of a release that hasn't gone live yet. */
export async function rescheduleSeries(
  seriesId: string,
  body: RescheduleSeriesRequest
): Promise<StudioSeries> {
  return apiRequest<StudioSeries>(studioPath(`/series/${seriesId}/schedule`), {
    method: "PATCH",
    body: JSON.stringify(body),
  })
}

/** Calls off a scheduled release; the series goes back to draft. */
export async function cancelSeriesSchedule(
  seriesId: string
): Promise<StudioSeries> {
  return apiRequest<StudioSeries>(studioPath(`/series/${seriesId}/schedule`), {
    method: "DELETE",
  })
}

export async function createEpisode(
  seriesId: string,
  body: CreateEpisodeRequest
): Promise<StudioEpisode> {
  return apiRequest<StudioEpisode>(studioPath(`/series/${seriesId}/episodes`), {
    method: "POST",
    body: JSON.stringify(body),
  })
}

export async function updateEpisode(
  seriesId: string,
  episodeId: string,
  body: UpdateEpisodeRequest
): Promise<StudioEpisode> {
  return apiRequest<StudioEpisode>(
    studioPath(`/series/${seriesId}/episodes/${episodeId}`),
    {
      method: "PATCH",
      body: JSON.stringify(body),
    }
  )
}

export async function deleteEpisode(
  seriesId: string,
  episodeId: string
): Promise<void> {
  await apiRequest<void>(
    studioPath(`/series/${seriesId}/episodes/${episodeId}`),
    { method: "DELETE" }
  )
}

export async function archiveEpisode(
  seriesId: string,
  episodeId: string
): Promise<StudioEpisode> {
  return apiRequest<StudioEpisode>(
    studioPath(`/series/${seriesId}/episodes/${episodeId}/archive`),
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  )
}

export async function reorderEpisodes(
  seriesId: string,
  body: ReorderEpisodesRequest
): Promise<void> {
  await apiRequest<void>(studioPath(`/series/${seriesId}/episodes/reorder`), {
    method: "PATCH",
    body: JSON.stringify(body),
  })
}

export async function getEpisode(
  seriesId: string,
  episodeId: string
): Promise<StudioEpisode> {
  return apiRequest<StudioEpisode>(
    studioPath(`/series/${seriesId}/episodes/${episodeId}`)
  )
}

function captionsPath(seriesId: string, episodeId: string, suffix = "") {
  return studioPath(
    `/series/${seriesId}/episodes/${episodeId}/captions${suffix}`
  )
}

export async function getEpisodeCaptions(
  seriesId: string,
  episodeId: string
): Promise<EpisodeCaptionsResponse> {
  return apiRequest<EpisodeCaptionsResponse>(captionsPath(seriesId, episodeId))
}

/** `language` may be a name ("French") or a tag ("fr"). */
export async function uploadEpisodeCaptions(
  seriesId: string,
  episodeId: string,
  language: string,
  body: UploadEpisodeCaptionsRequest
): Promise<EpisodeCaptionsResponse> {
  return apiRequest<EpisodeCaptionsResponse>(
    captionsPath(seriesId, episodeId, `/${encodeURIComponent(language)}`),
    { method: "PUT", body: JSON.stringify(body) }
  )
}

export async function deleteEpisodeCaptions(
  seriesId: string,
  episodeId: string,
  language: string
): Promise<EpisodeCaptionsResponse> {
  return apiRequest<EpisodeCaptionsResponse>(
    captionsPath(seriesId, episodeId, `/${encodeURIComponent(language)}`),
    { method: "DELETE" }
  )
}

export async function generateEpisodeCaptions(
  seriesId: string,
  episodeId: string
): Promise<EpisodeCaptionsResponse> {
  return apiRequest<EpisodeCaptionsResponse>(
    captionsPath(seriesId, episodeId, "/generate"),
    { method: "POST" }
  )
}

export async function getEpisodeUploadUrl(
  seriesId: string,
  episodeId: string,
  body: CreateVideoUploadRequest = {}
): Promise<UploadUrlResponse> {
  return apiRequest<UploadUrlResponse>(
    studioPath(`/series/${seriesId}/episodes/${episodeId}/upload-url`),
    { method: "POST", body: JSON.stringify(body) }
  )
}

/** Wizard flow — no series exists yet. */
export async function getImageUploadUrl(
  contentType: string
): Promise<ImageUploadUrlResponse> {
  return apiRequest<ImageUploadUrlResponse>(studioPath("/upload/image"), {
    method: "POST",
    body: JSON.stringify({ contentType }),
  })
}

/** Wizard flow — no series exists yet. */
export async function getWizardTrailerUploadUrl(
  contentType: string,
  body: CreateVideoUploadRequest = {}
): Promise<UploadUrlResponse> {
  return apiRequest<UploadUrlResponse>(studioPath("/upload/trailer"), {
    method: "POST",
    body: JSON.stringify({ ...body, contentType }),
  })
}

/** Edit flow — series already exists. */
export async function getSeriesImageUploadUrl(
  seriesId: string,
  contentType: string
): Promise<ImageUploadUrlResponse> {
  return apiRequest<ImageUploadUrlResponse>(
    studioPath(`/series/${seriesId}/upload/image`),
    {
      method: "POST",
      body: JSON.stringify({ contentType }),
    }
  )
}

/** Edit flow — series already exists. */
export async function getSeriesTrailerUploadUrl(
  seriesId: string,
  body: CreateVideoUploadRequest = {}
): Promise<UploadUrlResponse> {
  return apiRequest<UploadUrlResponse>(
    studioPath(`/series/${seriesId}/upload/trailer`),
    { method: "POST", body: JSON.stringify(body) }
  )
}

export async function getTrailerStatus(
  videoId: string
): Promise<TrailerStatusResponse> {
  return apiRequest<TrailerStatusResponse>(
    studioPath(`/trailer-status/${videoId}`)
  )
}

export async function waitForEpisodeStatus(
  seriesId: string,
  episodeId: string,
  targetStatus: EpisodeStatus,
  options: { intervalMs?: number; timeoutMs?: number } = {}
): Promise<StudioEpisode> {
  const { intervalMs = 3000, timeoutMs = 600_000 } = options
  const started = Date.now()

  while (Date.now() - started < timeoutMs) {
    const episode = await getEpisode(seriesId, episodeId)

    if (episode.status === targetStatus) {
      return episode
    }

    if (episode.status === "failed") {
      throw new Error(`Episode processing failed: ${episode.title}`)
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs))
  }

  throw new Error("Timed out waiting for episode processing")
}

export async function fetchPublicGenres(): Promise<PublicGenre[]> {
  return apiRequest<PublicGenre[]>("/api/v1/studio/public/genres")
}
