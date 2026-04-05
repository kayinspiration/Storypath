import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import type {
  Story,
  Scene,
  Choice,
  Variable,
  Condition,
  VariableActionRecord,
  StoryWithScenes,
} from "@/lib/types"
import { EditorProvider } from "@/lib/editor-context"
import { EditorShell } from "@/components/editor/editor-shell"

interface EditorPageProps {
  params: Promise<{ storyId: string }>
}

async function getStory(storyId: string): Promise<StoryWithScenes | null> {
  const supabase = await createClient()

  const { data: story } = await supabase
    .from("stories")
    .select("*")
    .eq("id", storyId)
    .single()

  if (!story) return null

  const { data: scenes } = await supabase
    .from("scenes")
    .select("*")
    .eq("story_id", storyId)
    .order("created_at")

  const { data: variables } = await supabase
    .from("variables")
    .select("*")
    .eq("story_id", storyId)

  const typedScenes = (scenes ?? []) as Scene[]
  const sceneIds = typedScenes.map((s) => s.id)

  const { data: choices } = await supabase
    .from("choices")
    .select("*")
    .in("scene_id", sceneIds.length > 0 ? sceneIds : [""])
    .order("sort_order")

  const typedChoices = (choices ?? []) as Choice[]
  const choiceIds = typedChoices.map((c) => c.id)

  const { data: conditions } = await supabase
    .from("conditions")
    .select("*")
    .in("choice_id", choiceIds.length > 0 ? choiceIds : [""])

  const { data: variableActions } = await supabase
    .from("variable_actions")
    .select("*")
    .in("choice_id", choiceIds.length > 0 ? choiceIds : [""])

  const typedConditions = (conditions ?? []) as Condition[]
  const typedVarActions = (variableActions ?? []) as VariableActionRecord[]

  const scenesWithChoices = typedScenes.map((scene) => ({
    ...scene,
    choices: typedChoices
      .filter((c) => c.scene_id === scene.id)
      .map((choice) => ({
        ...choice,
        conditions: typedConditions.filter(
          (cond) => cond.choice_id === choice.id
        ),
        variable_actions: typedVarActions.filter(
          (va) => va.choice_id === choice.id
        ),
      })),
  }))

  return {
    ...(story as Story),
    scenes: scenesWithChoices,
    variables: (variables ?? []) as Variable[],
  }
}

export default async function EditorPage({ params }: EditorPageProps) {
  const { storyId } = await params
  const story = await getStory(storyId)

  if (!story) notFound()

  return (
    <EditorProvider initialStory={story}>
      <EditorShell />
    </EditorProvider>
  )
}
