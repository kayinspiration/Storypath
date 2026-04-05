"use client"

import { MediaRenderer } from "@/components/shared/media-renderer"
import { ChoicePanel } from "./choice-panel"
import type { SceneWithChoices, ChoiceWithRelations } from "@/lib/types"

interface CardLayoutProps {
  scene: SceneWithChoices
  choices: ChoiceWithRelations[]
  onChoose: (choice: ChoiceWithRelations) => void
}

export function CardLayout({ scene, choices, onChoose }: CardLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-md flex-col gap-6">
        <MediaRenderer
          mediaType={scene.media_type}
          mediaUrl={scene.media_url}
          className="max-h-[40vh] w-full"
        />

        <div className="flex flex-col gap-2">
          {scene.title && (
            <h2 className="text-xl font-semibold">{scene.title}</h2>
          )}
          {scene.content && (
            <p className="leading-relaxed text-muted-foreground">
              {scene.content}
            </p>
          )}
        </div>

        <ChoicePanel choices={choices} onChoose={onChoose} />
      </div>
    </div>
  )
}
