import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type {
  Story,
  Scene,
  Choice,
  Variable,
  Condition,
  VariableActionRecord,
  StoryWithScenes,
} from "@/lib/types"
import { StoryViewer } from "@/components/viewer/story-viewer"

interface ViewerPageProps {
  params: Promise<{ slug: string }>
}

async function getPublishedStory(
  slug: string
): Promise<StoryWithScenes | null> {
  const supabase = await createClient()

  const { data: story } = await supabase
    .from("stories")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single()

  if (!story) return null

  const typedStory = story as Story

  const { data: scenes } = await supabase
    .from("scenes")
    .select("*")
    .eq("story_id", typedStory.id)
    .order("created_at")

  const { data: variables } = await supabase
    .from("variables")
    .select("*")
    .eq("story_id", typedStory.id)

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
    ...typedStory,
    scenes: scenesWithChoices,
    variables: (variables ?? []) as Variable[],
  }
}

export async function generateMetadata({
  params,
}: ViewerPageProps): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from("stories")
    .select("title, description, thumbnail_url")
    .eq("slug", slug)
    .eq("is_published", true)
    .single()

  const story = data as Pick<
    Story,
    "title" | "description" | "thumbnail_url"
  > | null

  if (!story) return { title: "Storypath" }

  return {
    title: `${story.title} | Storypath`,
    description: story.description ?? "인터랙티브 스토리를 경험하세요",
    openGraph: {
      title: story.title,
      description: story.description ?? "인터랙티브 스토리를 경험하세요",
      ...(story.thumbnail_url && { images: [story.thumbnail_url] }),
    },
  }
}

export default async function ViewerPage({ params }: ViewerPageProps) {
  const { slug } = await params
  const story = await getPublishedStory(slug)

  if (!story) notFound()

  return <StoryViewer story={story} />
}
