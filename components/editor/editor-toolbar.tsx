"use client"

import { useEditor, useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { LocaleSwitcher } from "@/components/shared/locale-switcher"
import {
  LayoutListIcon,
  WorkflowIcon,
  EyeIcon,
  ShareIcon,
  SaveIcon,
  Loader2Icon,
} from "lucide-react"

interface EditorToolbarProps {
  onPreview: () => void
  onPublish: () => void
}

export function EditorToolbar({ onPreview, onPublish }: EditorToolbarProps) {
  const { story, viewMode, isSaving, hasUnsavedChanges } = useEditor()
  const dispatch = useEditorDispatch()
  const { t } = useI18n()

  return (
    <header className="flex items-center gap-3 border-b bg-card px-4 py-2">
      <Input
        value={story.title}
        onChange={(e) =>
          dispatch({ type: "UPDATE_TITLE", payload: e.target.value })
        }
        className="max-w-[280px] border-none bg-transparent text-lg font-medium shadow-none focus-visible:ring-0"
        placeholder={t.editor.storyTitle}
      />

      <div className="flex-1" />

      <LocaleSwitcher />

      <ToggleGroup
        type="single"
        value={viewMode}
        onValueChange={(v) => {
          if (v) dispatch({ type: "SET_VIEW_MODE", payload: v as "flowchart" | "list" })
        }}
        size="sm"
      >
        <ToggleGroupItem value="flowchart" aria-label={t.editor.flowchart}>
          <WorkflowIcon data-icon="inline-start" />
          {t.editor.flowchart}
        </ToggleGroupItem>
        <ToggleGroupItem value="list" aria-label={t.editor.list}>
          <LayoutListIcon data-icon="inline-start" />
          {t.editor.list}
        </ToggleGroupItem>
      </ToggleGroup>

      {isSaving ? (
        <Badge variant="secondary">
          <Loader2Icon data-icon="inline-start" className="animate-spin" />
          {t.common.saving}
        </Badge>
      ) : hasUnsavedChanges ? (
        <Badge variant="outline">{t.common.unsaved}</Badge>
      ) : (
        <Badge variant="secondary">
          <SaveIcon data-icon="inline-start" />
          {t.common.saved}
        </Badge>
      )}

      <Button variant="outline" size="sm" onClick={onPreview}>
        <EyeIcon data-icon="inline-start" />
        {t.editor.preview}
      </Button>

      <Button size="sm" className="gradient-primary" onClick={onPublish}>
        <ShareIcon data-icon="inline-start" />
        {t.editor.publish}
      </Button>
    </header>
  )
}
