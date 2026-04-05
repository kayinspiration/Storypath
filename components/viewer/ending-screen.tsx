"use client"

import { Button } from "@/components/ui/button"
import { MediaRenderer } from "@/components/shared/media-renderer"
import { useI18n } from "@/lib/i18n"
import { RotateCcwIcon, ShareIcon } from "lucide-react"
import { toast } from "sonner"
import type { SceneWithChoices } from "@/lib/types"

interface EndingScreenProps {
  scene: SceneWithChoices
  storyTitle: string
  shareUrl: string
  onRestart: () => void
}

export function EndingScreen({
  scene,
  storyTitle,
  shareUrl,
  onRestart,
}: EndingScreenProps) {
  const { t } = useI18n()

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: storyTitle, url: shareUrl })
        return
      } catch {
        // user cancel
      }
    }
    await navigator.clipboard.writeText(shareUrl)
    toast.success(t.viewer.linkCopied)
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <MediaRenderer
          mediaType={scene.media_type}
          mediaUrl={scene.media_url}
          className="max-h-[40vh] w-full"
        />

        {scene.title && (
          <h2 className="text-2xl font-semibold">{scene.title}</h2>
        )}
        {scene.content && (
          <p className="leading-relaxed text-muted-foreground">
            {scene.content}
          </p>
        )}

        <div className="flex gap-3 pt-4">
          <Button variant="outline" size="lg" onClick={onRestart}>
            <RotateCcwIcon data-icon="inline-start" />
            {t.viewer.restart}
          </Button>
          <Button size="lg" className="gradient-primary" onClick={handleShare}>
            <ShareIcon data-icon="inline-start" />
            {t.viewer.share}
          </Button>
        </div>
      </div>
    </div>
  )
}
