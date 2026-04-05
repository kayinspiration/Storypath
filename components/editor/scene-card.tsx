"use client"

import { useCallback, useRef } from "react"
import { useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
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
  PlusIcon,
  TrashIcon,
  GripVerticalIcon,
  ImageIcon,
  LinkIcon,
  CopyIcon,
  SwatchBookIcon,
  LayoutGridIcon,
  MessageSquareIcon,
  MaximizeIcon,
  PlayIcon,
  FlagIcon,
} from "lucide-react"
import type { SceneWithChoices, ViewerLayout } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface SceneCardProps {
  scene: SceneWithChoices
  allScenes: SceneWithChoices[]
  isSelected: boolean
  index: number
}

export function SceneCard({
  scene,
  allScenes,
  isSelected,
  index,
}: SceneCardProps) {
  const dispatch = useEditorDispatch()
  const { t } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const select = () =>
    dispatch({ type: "SELECT_SCENE", payload: scene.id })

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
        text: "",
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
    <div
      onClick={select}
      className={cn(
        "group relative cursor-pointer rounded-xl bg-card transition-all",
        isSelected
          ? "ring-2 ring-primary shadow-ambient-lg"
          : "shadow-ambient hover:shadow-ambient-lg"
      )}
    >
      {/* Top accent bar */}
      {isSelected && (
        <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-primary" />
      )}

      <div className="flex flex-col gap-4 p-5 pt-6">
        {/* Header: index + badges + actions */}
        <div className="flex items-center gap-2">
          <GripVerticalIcon className="size-4 shrink-0 cursor-grab text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          <span className="text-xs font-medium text-muted-foreground">
            {index + 1}
          </span>

          {scene.is_start && (
            <Badge variant="secondary" className="gap-1 text-xs text-green-600">
              <PlayIcon className="size-3" />
              {t.editor.start}
            </Badge>
          )}
          {scene.is_ending && (
            <Badge variant="secondary" className="gap-1 text-xs text-red-500">
              <FlagIcon className="size-3" />
              {t.editor.ending}
            </Badge>
          )}

          <div className="flex-1" />

          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="sm"
              className="size-8 p-0"
              onClick={(e) => {
                e.stopPropagation()
                handleDeleteScene()
              }}
            >
              <TrashIcon className="size-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Title - Google Forms style: large, clean input */}
        <Input
          value={scene.title ?? ""}
          onChange={(e) => updateScene({ title: e.target.value })}
          placeholder={t.editor.sceneTitlePlaceholder}
          className="h-auto border-none bg-transparent px-0 text-lg font-medium shadow-none placeholder:text-muted-foreground/50 focus-visible:ring-0"
          onClick={(e) => e.stopPropagation()}
        />

        {/* Content */}
        <Textarea
          value={scene.content ?? ""}
          onChange={(e) => updateScene({ content: e.target.value })}
          placeholder={t.editor.sceneContentPlaceholder}
          className="min-h-[80px] resize-none border-none bg-transparent px-0 shadow-none placeholder:text-muted-foreground/50 focus-visible:ring-0"
          onClick={(e) => e.stopPropagation()}
        />

        {/* Media preview */}
        {scene.media_url && (
          <div className="relative overflow-hidden rounded-lg bg-muted">
            {scene.media_type === "youtube" ? (
              <div className="aspect-video">
                <iframe src={scene.media_url} className="size-full" allowFullScreen />
              </div>
            ) : (
              <img
                src={scene.media_url}
                alt=""
                className="max-h-[240px] w-full object-cover"
              />
            )}
            <Button
              variant="secondary"
              size="sm"
              className="absolute right-2 top-2 glass-panel"
              onClick={(e) => {
                e.stopPropagation()
                updateScene({ media_url: null, media_type: null })
              }}
            >
              <TrashIcon className="size-3" />
            </Button>
          </div>
        )}

        {/* Media buttons (when no media) */}
        {!scene.media_url && isSelected && (
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleMediaUpload}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
            >
              <ImageIcon data-icon="inline-start" />
              {t.editor.imageGif}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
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

        <Separator />

        {/* Choices - Google Forms style inline */}
        <div className="flex flex-col gap-2">
          {scene.choices.map((choice, ci) => (
            <div key={choice.id} className="flex items-center gap-2">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                {ci + 1}
              </div>
              <Input
                value={choice.text}
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_CHOICE",
                    payload: {
                      id: choice.id,
                      updates: { text: e.target.value },
                    },
                  })
                }
                placeholder={`${t.editor.choicePlaceholder} ${ci + 1}`}
                className="flex-1 border-none bg-secondary/50 shadow-none focus-visible:ring-1"
                onClick={(e) => e.stopPropagation()}
              />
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
                <SelectTrigger
                  className="w-[140px] border-none bg-secondary/50 text-xs shadow-none"
                  onClick={(e) => e.stopPropagation()}
                >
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
              <Button
                variant="ghost"
                size="sm"
                className="size-8 shrink-0 p-0"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteChoice(choice.id)
                }}
              >
                <TrashIcon className="size-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}

          {scene.choices.length < 5 && (
            <button
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary/50 hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation()
                handleAddChoice()
              }}
            >
              <PlusIcon className="size-4" />
              {t.editor.addChoice}
            </button>
          )}
        </div>

        {/* Bottom toolbar: layout + toggles (only when selected) */}
        {isSelected && (
          <>
            <Separator />
            <div className="flex flex-wrap items-center gap-3">
              <ToggleGroup
                type="single"
                value={scene.viewer_layout}
                onValueChange={(v) => {
                  if (v) updateScene({ viewer_layout: v as ViewerLayout })
                }}
                size="sm"
              >
                <ToggleGroupItem value="card">
                  <LayoutGridIcon data-icon="inline-start" />
                  {t.editor.layoutCard}
                </ToggleGroupItem>
                <ToggleGroupItem value="swipe">
                  <SwatchBookIcon data-icon="inline-start" />
                  {t.editor.layoutSwipe}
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

              <div className="flex-1" />

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Switch
                    id={`start-${scene.id}`}
                    checked={scene.is_start}
                    onCheckedChange={(v) => updateScene({ is_start: v })}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Label htmlFor={`start-${scene.id}`} className="text-xs">
                    {t.editor.isStart}
                  </Label>
                </div>
                <div className="flex items-center gap-1.5">
                  <Switch
                    id={`ending-${scene.id}`}
                    checked={scene.is_ending}
                    onCheckedChange={(v) => updateScene({ is_ending: v })}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Label htmlFor={`ending-${scene.id}`} className="text-xs">
                    {t.editor.isEnding}
                  </Label>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
