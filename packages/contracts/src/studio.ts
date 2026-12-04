/**
 * Studio API types — shared between creator-web and backend.
 */

import type { VideoCaption } from "./video-hosting.js"

export type SeriesType = "short_series" | "short_film"

export type SeriesStatus =
  | "draft"
  | "in_review"
  /** Cleared review; goes live at `scheduledPublishAt`. */
  | "scheduled"
  | "published"
  | "rejected"
  | "archived"

export const EpisodeAccessType = {
  FREE: "free",
  COIN_GATED: "coin_gated",
  PREMIUM: "premium",
} as const

export type EpisodeAccessType =
  (typeof EpisodeAccessType)[keyof typeof EpisodeAccessType]

export const EpisodeStatus = {
  PENDING: "pending",
  UPLOADING: "uploading",
  PROCESSING: "processing",
  READY: "ready",
  FAILED: "failed",
} as const

export type EpisodeStatus = (typeof EpisodeStatus)[keyof typeof EpisodeStatus]

export interface CastMember {
  fullName: string
  stageName?: string
}

export interface CrewMember {
  fullName: string
  role: string
}

export interface CreateSeriesRequest {
  title: string
  synopsis?: string
  type: SeriesType
  genres?: string[]
  language?: string
  tags?: string[]
  subtitleLanguages?: string[]
  cast?: CastMember[]
  crew?: CrewMember[]
  aiVerticalConversion?: boolean
  autoCaptions?: boolean
  posterUrl?: string
  trailerUrl?: string
  /** Stream uid of a trailer still processing; the server fills trailerUrl when it is ready. */
  trailerVideoHostingId?: string
}

export interface UpdateSeriesRequest {
  title?: string
  synopsis?: string
  genres?: string[]
  language?: string
  tags?: string[]
  posterUrl?: string
  trailerUrl?: string
  /** Stream uid of a trailer still processing; the server fills trailerUrl when it is ready. */
  trailerVideoHostingId?: string
  subtitleLanguages?: string[]
  cast?: CastMember[]
  crew?: CrewMember[]
  aiVerticalConversion?: boolean
  autoCaptions?: boolean
}

export interface PublishSeriesRequest {
  /**
   * ISO go-live time, at least 5 minutes and at most 12 months ahead. Omit or
   * null to publish as soon as the series clears review.
   */
  scheduledPublishAt?: string | null
}

export interface RescheduleSeriesRequest {
  /** New ISO go-live time, at least 5 minutes and at most 12 months ahead. */
  scheduledPublishAt: string
}

export interface CreateEpisodeRequest {
  title: string
  synopsis?: string
  accessType?: EpisodeAccessType
  coinPrice?: number
  aiVerticalConversion?: boolean
}

export interface UpdateEpisodeRequest {
  title?: string
  synopsis?: string
  accessType?: EpisodeAccessType
  coinPrice?: number
  aiVerticalConversion?: boolean
}

/** PATCH /studio/series/:seriesId/episodes/reorder */
export interface ReorderEpisodesRequest {
  episodeIds: string[]
}

/**
 * Body for the video upload-url endpoints. Sending `size` returns a resumable
 * tus upload URL; without it the server falls back to a basic upload URL.
 */
export interface CreateVideoUploadRequest {
  /** File size in bytes. */
  size?: number
  fileName?: string
  /** Kept for the wizard trailer endpoint, which validates it. */
  contentType?: string
}

export interface UploadUrlResponse {
  uploadUrl: string
  videoId: string
  protocol: "tus" | "basic"
}

/** GET /studio/uploads — one episode or trailer video and where it stands. */
export interface StudioUploadItem {
  kind: "episode" | "trailer"
  /** Episode id, or the series id for a trailer. */
  id: string
  seriesId: string
  seriesTitle: string
  title: string
  /**
   * `uploading` means the upload was started but Cloudflare hasn't received
   * the whole file (it may still be uploading in another tab or device, or
   * have been abandoned).
   */
  status: "uploading" | "processing" | "ready" | "failed"
  thumbnailUrl: string | null
  durationSeconds: number | null
  updatedAt: string
}

/** A submission waiting for its episodes to finish processing. */
export interface StudioPendingSubmission {
  seriesId: string
  seriesTitle: string
  submitRequestedAt: string
  /** Episodes not yet ready. */
  episodesRemaining: number
}

export interface StudioUploadsResponse {
  items: StudioUploadItem[]
  pendingSubmissions: StudioPendingSubmission[]
}

export interface ImageUploadUrlResponse {
  uploadUrl: string
  imageUrl: string
}

export interface TrailerStatusResponse {
  status: "pending" | "processing" | "ready" | "failed"
  hlsUrl: string | null
}

export interface StudioEpisode {
  id: string
  seriesId: string
  order: number
  title: string
  synopsis: string | null
  videoHostingId: string | null
  hlsUrl: string | null
  dashUrl: string | null
  thumbnailUrl: string | null
  durationSeconds: number | null
  status: EpisodeStatus
  accessType: EpisodeAccessType
  coinPrice: number | null
  aiVerticalConversion: boolean
  createdAt: string
  updatedAt: string
}

export interface StudioSeries {
  id: string
  creatorId: string
  title: string
  synopsis: string | null
  type: SeriesType
  status: SeriesStatus
  genres: string[]
  language: string
  tags: string[]
  subtitleLanguages: string[]
  posterUrl: string | null
  trailerUrl: string | null
  trailerVideoHostingId: string | null
  /** Set while a submission waits for episodes to finish processing. */
  submitRequestedAt: string | null
  /** Creator-picked go-live time (ISO). Null = as soon as it clears review. */
  scheduledPublishAt: string | null
  isPublic: boolean
  listedInSearch: boolean
  commentsEnabled: boolean
  tippingEnabled: boolean
  aiVerticalConversion: boolean
  autoCaptions: boolean
  createdAt: string
  updatedAt: string
  episodes?: StudioEpisode[]
}

export interface CatalogFeedItem {
  id: string
  seriesId: string
  seriesTitle: string
  /** Creator account id — required for gifting from For You */
  creatorId: string
  /** Studio / creator display name when available */
  creatorName: string | null
  title: string
  synopsis: string | null
  thumbnailUrl: string | null
  /** Series poster — used for For You card thumbnail */
  posterUrl: string | null
  /** Primary genre label when available */
  genre: string | null
  hlsUrl: string
  durationSeconds: number | null
  accessType: EpisodeAccessType
  kind: "trailer" | "episode"
}

export interface CatalogEpisodeDetail {
  id: string
  seriesId: string
  seriesTitle: string
  title: string
  synopsis: string | null
  thumbnailUrl: string | null
  playbackUrl: string
  durationSeconds: number | null
  accessType: EpisodeAccessType
  trailerUrl: string | null
}

/**
 * Home tab collections. Ranked tabs use engagement; editorial tabs filter
 * `Series.tags` (creators/admins should set these tags on publish).
 *
 * Tag conventions:
 * - old-nollywood → `old-nollywood` | `nollywood`
 * - ai-films → `ai-films` | `ai`
 * - sable-originals → `sable-originals` | `sable-original`
 */
export const CATALOG_COLLECTION_KEYS = [
  "featured",
  "trending",
  "new",
  "popular",
  "old-nollywood",
  "ai-films",
  "sable-originals",
] as const

export type CatalogCollectionKey = (typeof CATALOG_COLLECTION_KEYS)[number]

export interface CatalogCollectionSeries {
  id: string
  title: string
  synopsis: string | null
  type: SeriesType
  genres: string[]
  tags: string[]
  posterUrl: string | null
  publishedAt: string | null
  episodeCount: number
  creatorName: string | null
  /** Windowed view count when the collection is engagement-ranked. */
  viewCount: number | null
}

export interface CatalogPromotedHero {
  promotionId: string
  series: CatalogCollectionSeries
}

export interface CatalogCollectionResponse {
  key: CatalogCollectionKey
  title: string
  description: string
  items: CatalogCollectionSeries[]
  promotedHero?: CatalogPromotedHero | null
}

/** An admin-curated row on the Featured home tab. */
export interface CatalogHomeRail {
  id: string
  title: string
  items: CatalogCollectionSeries[]
}

/** Layout of the Featured home tab. */
export interface CatalogHomeResponse {
  hero: {
    /** "rail" when an admin hero rail is live, otherwise the Featured ranking. */
    source: "rail" | "algorithm"
    items: CatalogCollectionSeries[]
  }
  /** Shown before `hero.items` when a home banner promotion is active. */
  promotedHero: CatalogPromotedHero | null
  /** Admin rows in display order; empty when none are live. */
  rails: CatalogHomeRail[]
}

/** Seed list for the genres table — runtime catalog reads from the database. */
export const SERIES_GENRES = [
  "Drama",
  "Romance",
  "Comedy",
  "Thriller",
  "Documentary",
  "Anthology",
  "Sci-Fi",
  "Horror",
  "Music",
  "Action",
] as const

export type SeriesGenre = string

export interface PublicGenre {
  id: string
  name: string
  seriesCount: number
}

export interface PublicSeriesSearchFilters {
  /** Case-insensitive match on title and synopsis */
  q?: string
  /** Match series that include any of these genres */
  genres?: string[]
  type?: SeriesType
}

/** GET/PUT /studio/series/:seriesId/episodes/:episodeId/captions */
export interface EpisodeCaptionsResponse {
  captions: VideoCaption[]
  /**
   * False until the episode has an uploaded video. Captions belong to the
   * video, so they can only be added after it is uploaded.
   */
  videoAttached: boolean
  /**
   * The language Cloudflare will transcribe automatic captions in, or null
   * when the series' language isn't supported.
   */
  autoCaptionLanguage: string | null
}

/** PUT /studio/series/:seriesId/episodes/:episodeId/captions/:language */
export interface UploadEpisodeCaptionsRequest {
  /** Text of an .srt or .vtt file. */
  content: string
}
