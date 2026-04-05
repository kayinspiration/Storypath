"use client"

import { MediaRenderer } from "@/components/shared/media-renderer"
import { ChoicePanel } from "./choice-panel"
import type { SceneWithChoices, ChoiceWithRelations } from "@/lib/types"

interface FullscreenLayoutProps {
  scene: SceneWithChoices
  choices: ChoiceWithRelations[]
  onChoose: (choice: ChoiceWithRelations) => void
}

export function FullscreenLayout({
  scene,
  choices,
  onChoose,
}: FullscreenLayoutProps) {
  return (
    <div className="relative flex h-svh items-center justify-center bg-black">
      {scene.media_url && (
        <MediaRenderer
          mediaType={scene.media_type}
          mediaUrl={scene.media_url}
          className="size-full object-contain"
        />
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-24">
        <div className="mx-auto flex max-w-md flex-col gap-4">
          {scene.title && (
            <h2 className="text-lg font-semibold text-white">{scene.title}</h2>
          )}
          {scene.content && (
            <p className="text-sm leading-relaxed text-white/80">
              {scene.content}
            </p>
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
