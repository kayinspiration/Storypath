"use client"

import { MediaRenderer } from "@/components/shared/media-renderer"
import { ChoicePanel } from "./choice-panel"
import type { SceneWithChoices, ChoiceWithRelations } from "@/lib/types"

interface SwipeLayoutProps {
  scene: SceneWithChoices
  choices: ChoiceWithRelations[]
  onChoose: (choice: ChoiceWithRelations) => void
}

export function SwipeLayout({ scene, choices, onChoose }: SwipeLayoutProps) {
  return (
    <div className="relative flex h-svh flex-col">
      {scene.media_url ? (
        <div className="flex-1 overflow-hidden">
          <MediaRenderer
            mediaType={scene.media_type}
            mediaUrl={scene.media_url}
            className="size-full object-cover"
          />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center bg-muted" />
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-20">
        <div className="flex flex-col gap-4">
          {scene.title && (
            <h2 className="text-xl font-semibold text-white">{scene.title}</h2>
          )}
          {scene.content && (
            <p className="leading-relaxed text-white/80">{scene.content}</p>
          )}
          <ChoicePanel
            choices={choices}
            onChoose={onChoose}
            variant="overlay"
          />
        </div>
      </div>
    </div>
  )
}
