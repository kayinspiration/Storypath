"use client"

import type { MediaType } from "@/lib/types"
import { cn } from "@/lib/utils"

interface MediaRendererProps {
  mediaType: MediaType | null
  mediaUrl: string | null
  className?: string
}

export function MediaRenderer({
  mediaType,
  mediaUrl,
  className,
}: MediaRendererProps) {
  if (!mediaUrl || !mediaType) return null

  if (mediaType === "youtube") {
    return (
      <div className={cn("aspect-video overflow-hidden rounded-lg", className)}>
        <iframe
          src={mediaUrl}
          className="size-full"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    )
  }

  return (
    <img
      src={mediaUrl}
      alt=""
      className={cn("rounded-lg object-cover", className)}
    />
  )
}
