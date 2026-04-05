"use client"

import { useReducer, useCallback, useMemo } from "react"
import type {
  StoryWithScenes,
  SceneWithChoices,
  ChoiceWithRelations,
  Operator,
} from "@/lib/types"

// ─── State ──────────────────────────────────────────────
interface StoryEngineState {
  currentSceneId: string | null
  variables: Record<string, string>
  history: string[]
  isEnded: boolean
}

type StoryEngineAction =
  | { type: "MAKE_CHOICE"; payload: { choice: ChoiceWithRelations; nextSceneId: string } }
  | { type: "RESTART" }

// ─── Condition Evaluator ────────────────────────────────
function evaluateCondition(
  operator: Operator,
  variableValue: string,
  conditionValue: string
): boolean {
  const numA = Number(variableValue)
  const numB = Number(conditionValue)
  const isNumeric = !isNaN(numA) && !isNaN(numB)

  switch (operator) {
    case "eq":
      return variableValue === conditionValue
    case "neq":
      return variableValue !== conditionValue
    case "gt":
      return isNumeric && numA > numB
    case "lt":
      return isNumeric && numA < numB
    case "gte":
      return isNumeric && numA >= numB
    case "lte":
      return isNumeric && numA <= numB
    default:
      return false
  }
}

function applyVariableActions(
  variables: Record<string, string>,
  choice: ChoiceWithRelations
): Record<string, string> {
  const next = { ...variables }
  for (const va of choice.variable_actions) {
    const current = next[va.variable_id] ?? "0"
    switch (va.action) {
      case "set":
        next[va.variable_id] = va.value
        break
      case "increment":
        next[va.variable_id] = String(Number(current) + Number(va.value))
        break
      case "decrement":
        next[va.variable_id] = String(Number(current) - Number(va.value))
        break
    }
  }
  return next
}

// ─── Hook ───────────────────────────────────────────────
export function useStoryEngine(story: StoryWithScenes) {
  const startScene = useMemo(
    () => story.scenes.find((s) => s.is_start) ?? story.scenes[0] ?? null,
    [story.scenes]
  )

  const initialVariables = useMemo(() => {
    const vars: Record<string, string> = {}
    for (const v of story.variables) {
      vars[v.id] = v.default_value
    }
    return vars
  }, [story.variables])

  const [state, dispatch] = useReducer(
    (prev: StoryEngineState, action: StoryEngineAction): StoryEngineState => {
      switch (action.type) {
        case "MAKE_CHOICE": {
          const { choice, nextSceneId } = action.payload
          const newVars = applyVariableActions(prev.variables, choice)
          const nextScene = story.scenes.find((s) => s.id === nextSceneId)
          return {
            currentSceneId: nextSceneId,
            variables: newVars,
            history: [...prev.history, nextSceneId],
            isEnded: nextScene?.is_ending ?? false,
          }
        }
        case "RESTART":
          return {
            currentSceneId: startScene?.id ?? null,
            variables: initialVariables,
            history: startScene ? [startScene.id] : [],
            isEnded: false,
          }
        default:
          return prev
      }
    },
    {
      currentSceneId: startScene?.id ?? null,
      variables: initialVariables,
      history: startScene ? [startScene.id] : [],
      isEnded: startScene?.is_ending ?? false,
    }
  )

  const currentScene = useMemo(
    () => story.scenes.find((s) => s.id === state.currentSceneId) ?? null,
    [story.scenes, state.currentSceneId]
  )

  const availableChoices = useMemo(() => {
    if (!currentScene) return []
    return currentScene.choices.filter((choice) => {
      if (choice.conditions.length === 0) return true
      return choice.conditions.every((cond) => {
        const varValue = state.variables[cond.variable_id] ?? ""
        return evaluateCondition(cond.operator, varValue, cond.value)
      })
    })
  }, [currentScene, state.variables])

  const makeChoice = useCallback(
    (choice: ChoiceWithRelations) => {
      if (!choice.next_scene_id) return
      dispatch({
        type: "MAKE_CHOICE",
        payload: { choice, nextSceneId: choice.next_scene_id },
      })
    },
    []
  )

  const restart = useCallback(() => {
    dispatch({ type: "RESTART" })
  }, [])

  return {
    currentScene,
    availableChoices,
    isEnded: state.isEnded,
    history: state.history,
    variables: state.variables,
    makeChoice,
    restart,
  }
}
