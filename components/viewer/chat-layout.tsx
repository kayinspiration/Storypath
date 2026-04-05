"use client"

import { useRef, useEffect } from "react"
import { MediaRenderer } from "@/components/shared/media-renderer"
import { ChoicePanel } from "./choice-panel"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { SceneWithChoices, ChoiceWithRelations } from "@/lib/types"

interface ChatLayoutProps {
  scene: SceneWithChoices
  choices: ChoiceWithRelations[]
  onChoose: (choice: ChoiceWithRelations) => void
  history: string[]
  allScenes: SceneWithChoices[]
}

export function ChatLayout({
  scene,
  choices,
  onChoose,
  history,
  allScenes,
}: ChatLayoutProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [history.length])

  const pastScenes = history
    .slice(0, -1)
    .map((id) => allScenes.find((s) => s.id === id))
    .filter(Boolean) as SceneWithChoices[]

  return (
    <div className="flex h-svh flex-col">
      <ScrollArea className="flex-1">
        <div className="mx-auto flex max-w-lg flex-col gap-3 p-4">
          {pastScenes.map((pastScene) => (
            <div
              key={pastScene.id}
              className="rounded-2xl rounded-bl-sm bg-secondary px-4 py-3"
            >
              {pastScene.content && (
                <p className="text-sm">{pastScene.content}</p>
              )}
            </div>
          ))}

          {/* Current scene */}
          <div className="rounded-2xl rounded-bl-sm bg-secondary px-4 py-3">
            {scene.media_url && (
              <MediaRenderer
                mediaType={scene.media_type}
                mediaUrl={scene.media_url}
                className="mb-2 max-h-[200px] w-full"
              />
            )}
            {scene.title && (
              <p className="mb-1 text-sm font-medium">{scene.title}</p>
            )}
            {scene.content && (
              <p className="text-sm text-muted-foreground">{scene.content}</p>
            )}
          </div>

          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className="border-t bg-card">
        <div className="mx-auto max-w-lg">
          <ChoicePanel choices={choices} onChoose={onChoose} variant="chat" />
        </div>
      </div>
    </div>
  )
}
