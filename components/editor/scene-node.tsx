"use client"

import { memo, useCallback } from "react"
import { Handle, Position, type NodeProps } from "@xyflow/react"
import { useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { SceneWithChoices, ViewerLayout } from "@/lib/types"
import {
  PlayIcon,
  FlagIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

type SceneNodeData = {
  scene: SceneWithChoices
  isSelected: boolean
}

function SceneNodeComponent({ data }: NodeProps & { data: SceneNodeData }) {
  const { scene, isSelected } = data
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
    const { data: newChoice, error } = await supabase
      .from("choices")
      .insert({
        scene_id: scene.id,
        text: "",
        sort_order: scene.choices.length,
      })
      .select()
      .single()
    if (error || !newChoice) return
    dispatch({
      type: "ADD_CHOICE",
      payload: {
        sceneId: scene.id,
        choice: { ...(newChoice as any), conditions: [], variable_actions: [] },
      },
    })
  }, [scene.id, scene.choices.length, dispatch, t])

  const handleDeleteChoice = useCallback(
    async (choiceId: string, e: React.MouseEvent) => {
      e.stopPropagation()
      const supabase = createClient()
      await supabase.from("choices").delete().eq("id", choiceId)
      dispatch({
        type: "DELETE_CHOICE",
        payload: { sceneId: scene.id, choiceId },
      })
    },
    [scene.id, dispatch]
  )

  return (
    <div
      className={cn(
        "scene-node w-[280px] rounded-xl bg-card transition-all",
        isSelected
          ? "ring-2 ring-primary shadow-ambient-lg"
          : "shadow-ambient hover:shadow-ambient-lg"
      )}
    >
      {/* ── Target Handles: top + left (large drop zones) ── */}
      <Handle
        type="target"
        position={Position.Top}
        id="target-top"
        className="target-handle !-top-3 !left-1/2 !size-5 !-translate-x-1/2 !rounded-full !border-[3px] !border-primary/30 !bg-card"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="target-left"
        className="target-handle !-left-3 !top-1/2 !size-5 !-translate-y-1/2 !rounded-full !border-[3px] !border-primary/30 !bg-card"
      />

      {/* Top accent */}
      {isSelected && (
        <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-primary" />
      )}

      {/* Media thumbnail */}
      {scene.media_url && scene.media_type !== "youtube" && (
        <div className="h-[100px] overflow-hidden rounded-t-xl bg-muted">
          <img src={scene.media_url} alt="" className="size-full object-cover" />
        </div>
      )}

      <div className="flex flex-col gap-2 p-3">
        {/* Header badges */}
        <div className="flex items-center gap-1.5">
          {scene.is_start && (
            <Badge variant="secondary" className="gap-0.5 py-0 text-[10px] text-green-600">
              <PlayIcon className="size-2.5" />
              {t.editor.start}
            </Badge>
          )}
          {scene.is_ending && (
            <Badge variant="secondary" className="gap-0.5 py-0 text-[10px] text-red-500">
              <FlagIcon className="size-2.5" />
              {t.editor.ending}
            </Badge>
          )}
        </div>

        {/* Inline editable title */}
        <input
          value={scene.title ?? ""}
          onChange={(e) => updateScene({ title: e.target.value })}
          placeholder={t.editor.sceneTitlePlaceholder}
          className="nodrag w-full bg-transparent text-sm font-semibold outline-none placeholder:text-muted-foreground/40"
        />

        {/* Inline editable content */}
        <textarea
          value={scene.content ?? ""}
          onChange={(e) => updateScene({ content: e.target.value })}
          placeholder={t.editor.sceneContentPlaceholder}
          rows={2}
          className="nodrag w-full resize-none bg-transparent text-xs leading-relaxed text-muted-foreground outline-none placeholder:text-muted-foreground/30"
        />

        {/* ── Choices with source handles ── */}
        <div className="flex flex-col gap-1">
          {scene.choices.map((choice, i) => (
            <div key={choice.id} className="group/choice relative flex items-center gap-1.5">
              <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                {i + 1}
              </div>

              <input
                value={choice.text}
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_CHOICE",
                    payload: { id: choice.id, updates: { text: e.target.value } },
                  })
                }
                placeholder={`${t.editor.choicePlaceholder} ${i + 1}`}
                className="nodrag min-w-0 flex-1 rounded bg-secondary/60 px-2 py-1 text-[11px] outline-none transition-colors focus:bg-secondary"
              />

              <button
                className="nodrag size-4 shrink-0 opacity-0 transition-opacity group-hover/choice:opacity-100"
                onClick={(e) => handleDeleteChoice(choice.id, e)}
              >
                <TrashIcon className="size-3 text-muted-foreground hover:text-destructive" />
              </button>

              {/* Source handle — always visible blue circle on right */}
              <Handle
                type="source"
                position={Position.Right}
                id={choice.id}
                className="source-handle !-right-3 !size-4 !rounded-full !border-[3px] !border-card !bg-primary"
                style={{ top: "50%", transform: "translateY(-50%)" }}
              />
            </div>
          ))}

          {scene.choices.length < 5 && isSelected && (
            <button
              className="nodrag flex cursor-pointer items-center gap-1 rounded px-1 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
              onClick={handleAddChoice}
            >
              <PlusIcon className="size-3" />
              {t.editor.addChoice}
            </button>
          )}
        </div>
      </div>

      {/* Fallback bottom source handle when no choices */}
      {scene.choices.length === 0 && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="source-handle !-bottom-3 !size-5 !rounded-full !border-[3px] !border-card !bg-muted-foreground/40"
        />
      )}
    </div>
  )
}

export const SceneNode = memo(SceneNodeComponent)
