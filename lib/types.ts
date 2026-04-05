// ─── Viewer Layout Types ────────────────────────────────
export type ViewerLayout = "swipe" | "card" | "chat" | "fullscreen"
export type MediaType = "image" | "gif" | "youtube"
export type VarType = "boolean" | "number" | "string"
export type Operator = "eq" | "neq" | "gt" | "lt" | "gte" | "lte"
export type VariableAction = "set" | "increment" | "decrement"

// ─── Core Domain Types ──────────────────────────────────
export interface Story {
  id: string
  title: string
  description: string | null
  thumbnail_url: string | null
  slug: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface Scene {
  id: string
  story_id: string
  title: string | null
  content: string | null
  media_type: MediaType | null
  media_url: string | null
  viewer_layout: ViewerLayout
  is_start: boolean
  is_ending: boolean
  position_x: number
  position_y: number
  created_at: string
}

export interface Choice {
  id: string
  scene_id: string
  text: string
  next_scene_id: string | null
  sort_order: number
}

export interface Variable {
  id: string
  story_id: string
  name: string
  var_type: VarType
  default_value: string
}

export interface Condition {
  id: string
  choice_id: string
  variable_id: string
  operator: Operator
  value: string
}

export interface VariableActionRecord {
  id: string
  choice_id: string
  variable_id: string
  action: VariableAction
  value: string
}

// ─── Composite Types (에디터/뷰어용) ────────────────────
export interface SceneWithChoices extends Scene {
  choices: ChoiceWithRelations[]
}

export interface ChoiceWithRelations extends Choice {
  conditions: Condition[]
  variable_actions: VariableActionRecord[]
}

export interface StoryWithScenes extends Story {
  scenes: SceneWithChoices[]
  variables: Variable[]
}

// NOTE: Supabase Database 타입은 Supabase CLI `supabase gen types typescript`로
// 자동 생성하는 것을 권장합니다. DB 연결 설정 후 생성하세요.
// 현재는 untyped client를 사용하며, 결과를 도메인 타입으로 캐스팅합니다.
