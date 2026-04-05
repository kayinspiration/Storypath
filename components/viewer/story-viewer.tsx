"use client"

import { useStoryEngine } from "@/hooks/use-story-engine"
import { useI18n } from "@/lib/i18n"
import { SceneRenderer } from "./scene-renderer"
import { EndingScreen } from "./ending-screen"
import type { StoryWithScenes } from "@/lib/types"

interface StoryViewerProps {
  story: StoryWithScenes
}

export function StoryViewer({ story }: StoryViewerProps) {
  const {
    currentScene,
    availableChoices,
    isEnded,
    history,
    makeChoice,
    restart,
  } = useStoryEngine(story)
  const { t } = useI18n()

  if (!currentScene) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <p className="text-muted-foreground">{t.viewer.noScenes}</p>
      </div>
    )
  }

  if (isEnded) {
    return (
      <EndingScreen
        scene={currentScene}
        storyTitle={story.title}
        shareUrl={typeof window !== "undefined" ? window.location.href : ""}
        onRestart={restart}
      />
    )
  }

  return (
    <SceneRenderer
      scene={currentScene}
      choices={availableChoices}
      onChoose={makeChoice}
      history={history}
      allScenes={story.scenes}
    />
  )
}
