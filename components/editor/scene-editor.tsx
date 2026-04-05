"use client"

import { useCallback } from "react"
import { useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  XIcon,
  PlusIcon,
  TrashIcon,
  SwatchBookIcon,
  LayoutGridIcon,
  MessageSquareIcon,
  MaximizeIcon,
  ImageIcon,
  LinkIcon,
} from "lucide-react"
import type { SceneWithChoices, ViewerLayout } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface SceneEditorProps {
  scene: SceneWithChoices
  allScenes: SceneWithChoices[]
  onClose: () => void
}

export function SceneEditor({ scene, allScenes, onClose }: SceneEditorProps) {
  const dispatch = useEditorDispatch()
  const { t } = useI18n()

  const updateScene = useCallback(
    (updates: Partial<SceneWithChoices>) => {
      dispatch({ type: "UPDATE_SCENE", payload: { id: scene.id, updates } })
    },
    [dispatch, scene.id]
  )

  const handleAddChoice = useCallback(async () => {
    if (scene.choices.length >= 5) {
      toast.error(t.editor.maxChoices)
      return
    }

    const supabase = createClient()
    const { data, error } = await supabase
      .from("choices")
      .insert({
        scene_id: scene.id,
        text: `${t.editor.choices} ${scene.choices.length + 1}`,
        sort_order: scene.choices.length,
      })
      .select()
      .single()

    if (error || !data) return

    dispatch({
      type: "ADD_CHOICE",
      payload: {
        sceneId: scene.id,
        choice: { ...(data as any), conditions: [], variable_actions: [] },
      },
    })
  }, [scene.id, scene.choices.length, dispatch, t])

  const handleDeleteChoice = useCallback(
    async (choiceId: string) => {
      const supabase = createClient()
      await supabase.from("choices").delete().eq("id", choiceId)
      dispatch({
        type: "DELETE_CHOICE",
        payload: { sceneId: scene.id, choiceId },
      })
    },
    [scene.id, dispatch]
  )

  const handleDeleteScene = useCallback(async () => {
    const supabase = createClient()
    await supabase.from("scenes").delete().eq("id", scene.id)
    dispatch({ type: "DELETE_SCENE", payload: scene.id })
  }, [scene.id, dispatch])

  const handleMediaUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      if (file.size > 10 * 1024 * 1024) {
        toast.error(t.editor.fileSizeError)
        return
      }

      const supabase = createClient()
      const ext = file.name.split(".").pop()
      const path = `${scene.story_id}/${scene.id}.${ext}`

      const { error } = await supabase.storage
        .from("media")
        .upload(path, file, { upsert: true })

      if (error) {
        toast.error(t.editor.uploadError)
        return
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("media").getPublicUrl(path)

      const mediaType = file.type.includes("gif") ? "gif" : "image"
      updateScene({ media_url: publicUrl, media_type: mediaType as any })
      toast.success(t.editor.uploadSuccess)
    },
    [scene.story_id, scene.id, updateScene, t]
  )

  const otherScenes = allScenes.filter((s) => s.id !== scene.id)

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-sm font-medium">{t.editor.sceneEdit}</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <XIcon data-icon="inline-start" />
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="scene-title">{t.editor.sceneTitle}</Label>
          <Input
            id="scene-title"
            value={scene.title ?? ""}
            onChange={(e) => updateScene({ title: e.target.value })}
            placeholder={t.editor.sceneTitlePlaceholder}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="scene-content">{t.editor.sceneContent}</Label>
          <Textarea
            id="scene-content"
            value={scene.content ?? ""}
            onChange={(e) => updateScene({ content: e.target.value })}
            placeholder={t.editor.sceneContentPlaceholder}
            rows={5}
          />
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <Label>{t.editor.media}</Label>
        {scene.media_url ? (
          <div className="relative overflow-hidden rounded-md bg-muted">
            {scene.media_type === "youtube" ? (
              <div className="aspect-video">
                <iframe
                  src={scene.media_url}
                  className="size-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src={scene.media_url}
                alt=""
                className="max-h-[200px] w-full object-cover"
              />
            )}
            <Button
              variant="destructive"
              size="sm"
              className="absolute right-2 top-2"
              onClick={() =>
                updateScene({ media_url: null, media_type: null })
              }
            >
              <TrashIcon data-icon="inline-start" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <label className="cursor-pointer">
                <ImageIcon data-icon="inline-start" />
                {t.editor.imageGif}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleMediaUpload}
                />
              </label>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const url = prompt(t.editor.youtubePrompt)
                if (!url) return
                const videoId = url.match(
                  /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=))([^&?]+)/
                )?.[1]
                if (videoId) {
                  updateScene({
                    media_url: `https://www.youtube.com/embed/${videoId}`,
                    media_type: "youtube" as any,
                  })
                }
              }}
            >
              <LinkIcon data-icon="inline-start" />
              {t.editor.youtube}
            </Button>
          </div>
        )}
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <Label>{t.editor.viewerLayout}</Label>
        <ToggleGroup
          type="single"
          value={scene.viewer_layout}
          onValueChange={(v) => {
            if (v) updateScene({ viewer_layout: v as ViewerLayout })
          }}
          className="justify-start"
          size="sm"
        >
          <ToggleGroupItem value="swipe">
            <SwatchBookIcon data-icon="inline-start" />
            {t.editor.layoutSwipe}
          </ToggleGroupItem>
          <ToggleGroupItem value="card">
            <LayoutGridIcon data-icon="inline-start" />
            {t.editor.layoutCard}
          </ToggleGroupItem>
          <ToggleGroupItem value="chat">
            <MessageSquareIcon data-icon="inline-start" />
            {t.editor.layoutChat}
          </ToggleGroupItem>
          <ToggleGroupItem value="fullscreen">
            <MaximizeIcon data-icon="inline-start" />
            {t.editor.layoutFullscreen}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Switch
            id="is-start"
            checked={scene.is_start}
            onCheckedChange={(v) => updateScene({ is_start: v })}
          />
          <Label htmlFor="is-start">{t.editor.isStart}</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="is-ending"
            checked={scene.is_ending}
            onCheckedChange={(v) => updateScene({ is_ending: v })}
          />
          <Label htmlFor="is-ending">{t.editor.isEnding}</Label>
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Label>{t.editor.choices}</Label>
          <span className="text-xs text-muted-foreground">
            ({scene.choices.length}/5)
          </span>
        </div>

        {scene.choices.map((choice) => (
          <div
            key={choice.id}
            className="flex flex-col gap-2 rounded-md bg-secondary p-3"
          >
            <div className="flex items-center gap-2">
              <Input
                value={choice.text}
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_CHOICE",
                    payload: { id: choice.id, updates: { text: e.target.value } },
                  })
                }
                placeholder={t.editor.choicePlaceholder}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteChoice(choice.id)}
              >
                <TrashIcon data-icon="inline-start" className="text-destructive" />
              </Button>
            </div>

            <Select
              value={choice.next_scene_id ?? "none"}
              onValueChange={(v) =>
                dispatch({
                  type: "UPDATE_CHOICE",
                  payload: {
                    id: choice.id,
                    updates: { next_scene_id: v === "none" ? null : v },
                  },
                })
              }
            >
              <SelectTrigger className="text-xs">
                <SelectValue placeholder={t.editor.nextScene} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t.editor.noConnection}</SelectItem>
                {otherScenes.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.title || t.editor.untitledScene}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        {scene.choices.length < 5 && (
          <Button
            variant="outline"
            size="sm"
            className="border-dashed"
            onClick={handleAddChoice}
          >
            <PlusIcon data-icon="inline-start" />
            {t.editor.addChoice}
          </Button>
        )}
      </div>

      <Separator />

      <Button variant="destructive" size="sm" onClick={handleDeleteScene}>
        <TrashIcon data-icon="inline-start" />
        {t.editor.deleteScene}
      </Button>
    </div>
  )
}
