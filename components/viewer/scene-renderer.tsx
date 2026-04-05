"use client"

import type { SceneWithChoices, ChoiceWithRelations } from "@/lib/types"
import { CardLayout } from "./card-layout"
import { SwipeLayout } from "./swipe-layout"
import { ChatLayout } from "./chat-layout"
import { FullscreenLayout } from "./fullscreen-layout"

interface SceneRendererProps {
  scene: SceneWithChoices
  choices: ChoiceWithRelations[]
  onChoose: (choice: ChoiceWithRelations) => void
  history: string[]
  allScenes: SceneWithChoices[]
}

export function SceneRenderer({
  scene,
  choices,
  onChoose,
  history,
  allScenes,
}: SceneRendererProps) {
  switch (scene.viewer_layout) {
    case "swipe":
      return (
        <SwipeLayout scene={scene} choices={choices} onChoose={onChoose} />
      )
    case "chat":
      return (
        <ChatLayout
          scene={scene}
          choices={choices}
          onChoose={onChoose}
          history={history}
          allScenes={allScenes}
        />
      )
    case "fullscreen":
      return (
        <FullscreenLayout
          scene={scene}
          choices={choices}
          onChoose={onChoose}
        />
      )
    case "card":
    default:
      return (
        <CardLayout scene={scene} choices={choices} onChoose={onChoose} />
      )
  }
}
