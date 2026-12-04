import { cn } from "@workspace/ui/lib/utils"
import { Clapperboard, Film } from "lucide-react"
import type { ProjectIconVariant } from "../../types"

const PROJECT_ICON_COLORS: Record<ProjectIconVariant, string> = {
  purple: "var(--primary)",
  pink: "#EC4899",
  blue: "#0EA5E9",
}

interface ProjectListThumbnailProps {
  variant: ProjectIconVariant
  /** Project type label, e.g. "Short film" or "Short series". */
  projectType: string
  className?: string
  iconClassName?: string
}

export function ProjectListThumbnail({
  variant,
  projectType,
  className,
  iconClassName,
}: ProjectListThumbnailProps) {
  const color = PROJECT_ICON_COLORS[variant]
  // Clapperboard for series, film strip for movies.
  const Icon = projectType === "Short film" ? Film : Clapperboard

  return (
    <div
      className={cn(
        "flex h-[70px] w-12 shrink-0 items-center justify-center rounded-xl text-white",
        className
      )}
      style={{ backgroundColor: color }}
    >
      <Icon
        className={cn("size-5", iconClassName)}
        strokeWidth={1.75}
        aria-hidden
      />
    </div>
  )
}
