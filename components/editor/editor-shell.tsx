"use client"

import { useState, useCallback } from "react"
import { useEditor, useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { EditorToolbar } from "./editor-toolbar"
import { FlowchartView } from "./flowchart-view"
import { SceneCard } from "./scene-card"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAutosave } from "@/hooks/use-autosave"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { PlusIcon } from "lucide-react"

export function EditorShell() {
  const { story, viewMode, selectedSceneId } = useEditor()
  const dispatch = useEditorDispatch()
  const { t } = useI18n()
  const [previewOpen, setPreviewOpen] = useState(false)

  useAutosave()

  const handlePublish = useCallback(async () => {
    const supabase = createClient()
    const { error } = await supabase
      .from("stories")
      .update({ is_published: true })
      .eq("id", story.id)

    if (error) {
      toast.error(t.editor.publishError)
      return
    }

    const url = `${window.location.origin}/s/${story.slug}`
    await navigator.clipboard.writeText(url)
    toast.success(t.editor.publishSuccess)
  }, [story.id, story.slug, t])

  const handleAddScene = useCallback(async () => {
    const supabase = createClient()
    const sceneCount = story.scenes.length
    const newScene = {
      story_id: story.id,
      title: "",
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
    <div className="flex h-svh flex-col bg-background">
      <EditorToolbar
        onPreview={() => setPreviewOpen(true)}
        onPublish={handlePublish}
      />

      {viewMode === "flowchart" ? (
        <div className="flex-1 overflow-hidden">
          <FlowchartView />
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8">
            {story.scenes.map((scene, i) => (
              <SceneCard
                key={scene.id}
                scene={scene}
                allScenes={story.scenes}
                isSelected={scene.id === selectedSceneId}
                index={i}
              />
            ))}

            <button
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/20 py-8 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              onClick={handleAddScene}
            >
              <PlusIcon className="size-5" />
              <span className="text-sm font-medium">{t.editor.addScene}</span>
            </button>
          </div>
        </ScrollArea>
      )}

      <Sheet open={previewOpen} onOpenChange={setPreviewOpen}>
        <SheetContent side="right" className="w-[400px] sm:max-w-none">
          <SheetTitle>{t.editor.preview}</SheetTitle>
        </SheetContent>
      </Sheet>
    </div>
  )
}
