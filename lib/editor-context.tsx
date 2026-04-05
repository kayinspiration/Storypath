"use client"

import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react"
import type {
  StoryWithScenes,
  Scene,
  Choice,
  ViewerLayout,
  SceneWithChoices,
  ChoiceWithRelations,
} from "@/lib/types"

// ─── State ──��───────────────────────────────────────────
export interface EditorState {
  story: StoryWithScenes
  selectedSceneId: string | null
  viewMode: "flowchart" | "list"
  isSaving: boolean
  hasUnsavedChanges: boolean
}

// ─── Actions ────────────────────────────────────────────
export type EditorAction =
  | { type: "SET_STORY"; payload: StoryWithScenes }
  | { type: "UPDATE_TITLE"; payload: string }
  | { type: "SET_VIEW_MODE"; payload: "flowchart" | "list" }
  | { type: "SELECT_SCENE"; payload: string | null }
  | { type: "ADD_SCENE"; payload: SceneWithChoices }
  | { type: "UPDATE_SCENE"; payload: { id: string; updates: Partial<Scene> } }
  | { type: "DELETE_SCENE"; payload: string }
  | { type: "ADD_CHOICE"; payload: { sceneId: string; choice: ChoiceWithRelations } }
  | { type: "UPDATE_CHOICE"; payload: { id: string; updates: Partial<Choice> } }
  | { type: "DELETE_CHOICE"; payload: { sceneId: string; choiceId: string } }
  | { type: "UPDATE_SCENE_POSITION"; payload: { id: string; x: number; y: number } }
  | { type: "SET_SAVING"; payload: boolean }
  | { type: "MARK_SAVED" }

// ─── Reducer ────────���───────────────────────────────────
function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "SET_STORY":
      return { ...state, story: action.payload, hasUnsavedChanges: false }

    case "UPDATE_TITLE":
      return {
        ...state,
        story: { ...state.story, title: action.payload },
        hasUnsavedChanges: true,
      }

    case "SET_VIEW_MODE":
      return { ...state, viewMode: action.payload }

    case "SELECT_SCENE":
      return { ...state, selectedSceneId: action.payload }

    case "ADD_SCENE":
      return {
        ...state,
        story: {
          ...state.story,
          scenes: [...state.story.scenes, action.payload],
        },
        selectedSceneId: action.payload.id,
        hasUnsavedChanges: true,
      }

    case "UPDATE_SCENE":
      return {
        ...state,
        story: {
          ...state.story,
          scenes: state.story.scenes.map((s) =>
            s.id === action.payload.id
              ? { ...s, ...action.payload.updates }
              : s
          ),
        },
        hasUnsavedChanges: true,
      }

    case "DELETE_SCENE": {
      const deletedId = action.payload
      return {
        ...state,
        story: {
          ...state.story,
          scenes: state.story.scenes
            .filter((s) => s.id !== deletedId)
            .map((s) => ({
              ...s,
              choices: s.choices.map((c) => ({
                ...c,
                next_scene_id:
                  c.next_scene_id === deletedId ? null : c.next_scene_id,
              })),
            })),
        },
        selectedSceneId:
          state.selectedSceneId === deletedId
            ? null
            : state.selectedSceneId,
        hasUnsavedChanges: true,
      }
    }

    case "ADD_CHOICE":
      return {
        ...state,
        story: {
          ...state.story,
          scenes: state.story.scenes.map((s) =>
            s.id === action.payload.sceneId
              ? { ...s, choices: [...s.choices, action.payload.choice] }
              : s
          ),
        },
        hasUnsavedChanges: true,
      }

    case "UPDATE_CHOICE":
      return {
        ...state,
        story: {
          ...state.story,
          scenes: state.story.scenes.map((s) => ({
            ...s,
            choices: s.choices.map((c) =>
              c.id === action.payload.id
                ? { ...c, ...action.payload.updates }
                : c
            ),
          })),
        },
        hasUnsavedChanges: true,
      }

    case "DELETE_CHOICE":
      return {
        ...state,
        story: {
          ...state.story,
          scenes: state.story.scenes.map((s) =>
            s.id === action.payload.sceneId
              ? {
                  ...s,
                  choices: s.choices.filter(
                    (c) => c.id !== action.payload.choiceId
                  ),
                }
              : s
          ),
        },
        hasUnsavedChanges: true,
      }

    case "UPDATE_SCENE_POSITION":
      return {
        ...state,
        story: {
          ...state.story,
          scenes: state.story.scenes.map((s) =>
            s.id === action.payload.id
              ? {
                  ...s,
                  position_x: action.payload.x,
                  position_y: action.payload.y,
                }
              : s
          ),
        },
        hasUnsavedChanges: true,
      }

    case "SET_SAVING":
      return { ...state, isSaving: action.payload }

    case "MARK_SAVED":
      return { ...state, hasUnsavedChanges: false, isSaving: false }

    default:
      return state
  }
}

// ─��─ Context ────────────────────────────────────────────
const EditorContext = createContext<EditorState | null>(null)
const EditorDispatchContext = createContext<Dispatch<EditorAction> | null>(null)

export function EditorProvider({
  initialStory,
  children,
}: {
  initialStory: StoryWithScenes
  children: ReactNode
}) {
  const [state, dispatch] = useReducer(editorReducer, {
    story: initialStory,
    selectedSceneId: null,
    viewMode: "list" as const,
    isSaving: false,
    hasUnsavedChanges: false,
  })

  return (
    <EditorContext.Provider value={state}>
      <EditorDispatchContext.Provider value={dispatch}>
        {children}
      </EditorDispatchContext.Provider>
    </EditorContext.Provider>
  )
}

export function useEditor() {
  const context = useContext(EditorContext)
  if (!context) throw new Error("useEditor must be used within EditorProvider")
  return context
}

export function useEditorDispatch() {
  const context = useContext(EditorDispatchContext)
  if (!context)
    throw new Error("useEditorDispatch must be used within EditorProvider")
  return context
}
