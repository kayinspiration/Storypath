"use client"

import { useCallback } from "react"
import { useEditor, useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  PlusIcon,
  PlayIcon,
  FlagIcon,
  ArrowRightIcon,
  GripVerticalIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export function ListView() {
  const { story, selectedSceneId } = useEditor()
  const dispatch = useEditorDispatch()
  const { t } = useI18n()

  const handleAddScene = useCallback(async () => {
    const supabase = createClient()
    const sceneCount = story.scenes.length
    const newScene = {
      story_id: story.id,
      title: `${t.editor.scene} ${sceneCount + 1}`,
      content: "",
      viewer_layout: "card" as const,
      is_start: sceneCount === 0,
      is_ending: false,
      position_x: 100 + (sceneCount % 4) * 250,
      position_y: 100 + Math.floor(sceneCount / 4) * 200,
    }

    const { data, error } = await supabase
      .from("scenes")
      .insert(newScene)
      .select()
      .single()

    if (error || !data) return

    dispatch({
      type: "ADD_SCENE",
      payload: { ...(data as any), choices: [] },
    })
  }, [story.id, story.scenes.length, dispatch])

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto flex max-w-2xl flex-col gap-3 p-6">
        {story.scenes.map((scene) => (
          <Card
            key={scene.id}
            className={cn(
              "cursor-pointer transition-shadow hover:shadow-ambient",
              selectedSceneId === scene.id && "ring-2 ring-primary"
            )}
            onClick={() =>
              dispatch({ type: "SELECT_SCENE", payload: scene.id })
            }
          >
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <GripVerticalIcon className="size-4 text-muted-foreground" />
              <div className="flex items-center gap-1.5">
                {scene.is_start && (
                  <Badge variant="secondary" className="text-green-600">
                    <PlayIcon data-icon="inline-start" />
                    {t.editor.start}
                  </Badge>
                )}
                {scene.is_ending && (
                  <Badge variant="secondary" className="text-red-500">
                    <FlagIcon data-icon="inline-start" />
                    {t.editor.ending}
                  </Badge>
                )}
              </div>
              <CardTitle className="flex-1 text-base">
                {scene.title || t.editor.untitledScene}
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                {scene.viewer_layout}
              </Badge>
            </CardHeader>

            <CardContent className="flex flex-col gap-2">
              {scene.content && (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {scene.content}
                </p>
              )}

              {scene.media_url && scene.media_type !== "youtube" && (
                <div className="h-[120px] overflow-hidden rounded-md bg-muted">
                  <img
                    src={scene.media_url}
                    alt=""
                    className="size-full object-cover"
                  />
                </div>
              )}

              {scene.choices.length > 0 && (
                <div className="flex flex-col gap-1 pt-1">
                  {scene.choices.map((choice) => {
                    const targetScene = story.scenes.find(
                      (s) => s.id === choice.next_scene_id
                    )
                    return (
                      <div
                        key={choice.id}
                        className="flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5 text-sm"
                      >
                        <span className="flex-1">{choice.text}</span>
                        {targetScene && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <ArrowRightIcon className="size-3" />
                            {targetScene.title || t.editor.untitledScene}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        <Button
          variant="outline"
          className="border-dashed"
          onClick={handleAddScene}
        >
          <PlusIcon data-icon="inline-start" />
          {t.editor.addScene}
        </Button>
      </div>
    </ScrollArea>
  )
}
