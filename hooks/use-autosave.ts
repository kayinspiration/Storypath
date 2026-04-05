"use client"

import { useEffect, useRef } from "react"
import { useEditor, useEditorDispatch } from "@/lib/editor-context"
import { createClient } from "@/lib/supabase/client"

const DEBOUNCE_MS = 2000

export function useAutosave() {
  const { story, hasUnsavedChanges } = useEditor()
  const dispatch = useEditorDispatch()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const storyRef = useRef(story)
  storyRef.current = story

  useEffect(() => {
    if (!hasUnsavedChanges) return

    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(async () => {
      const current = storyRef.current
      dispatch({ type: "SET_SAVING", payload: true })

      const supabase = createClient()

      // 스토리 메타데이터 저장
      await supabase
        .from("stories")
        .update({
          title: current.title,
          description: current.description,
        })
        .eq("id", current.id)

      // 장면 일괄 저장 (upsert)
      if (current.scenes.length > 0) {
        const scenesData = current.scenes.map((s) => ({
          id: s.id,
          story_id: s.story_id,
          title: s.title,
          content: s.content,
          media_type: s.media_type,
          media_url: s.media_url,
          viewer_layout: s.viewer_layout,
          is_start: s.is_start,
          is_ending: s.is_ending,
          position_x: s.position_x,
          position_y: s.position_y,
        }))

        await supabase.from("scenes").upsert(scenesData)
      }

      // 선택지 일괄 저장
      const allChoices = current.scenes.flatMap((s) =>
        s.choices.map((c) => ({
          id: c.id,
          scene_id: c.scene_id,
          text: c.text,
          next_scene_id: c.next_scene_id,
          sort_order: c.sort_order,
        }))
      )

      if (allChoices.length > 0) {
        await supabase.from("choices").upsert(allChoices)
      }

      dispatch({ type: "MARK_SAVED" })
    }, DEBOUNCE_MS)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [hasUnsavedChanges, dispatch])
}
