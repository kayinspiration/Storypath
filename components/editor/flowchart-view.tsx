"use client"

import { useCallback, useMemo, useEffect } from "react"
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  type Node,
  type Edge,
  type Connection,
  type NodeTypes,
  type EdgeTypes,
  ConnectionLineType,
  MarkerType,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { useEditor, useEditorDispatch } from "@/lib/editor-context"
import { useI18n } from "@/lib/i18n"
import { SceneNode } from "./scene-node"
import { NoodleEdge } from "./noodle-edge"
import { Button } from "@/components/ui/button"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

const nodeTypes: NodeTypes = {
  scene: SceneNode as unknown as NodeTypes["scene"],
}

const edgeTypes: EdgeTypes = {
  noodle: NoodleEdge as unknown as EdgeTypes["noodle"],
}

export function FlowchartView() {
  const { story, selectedSceneId } = useEditor()
  const dispatch = useEditorDispatch()
  const { t } = useI18n()

  const buildNodes = useCallback(
    (): Node[] =>
      story.scenes.map((scene) => ({
        id: scene.id,
        type: "scene",
        position: { x: scene.position_x, y: scene.position_y },
        data: { scene, isSelected: scene.id === selectedSceneId },
      })),
    [story.scenes, selectedSceneId]
  )

  const buildEdges = useCallback(
    (): Edge[] =>
      story.scenes.flatMap((scene) =>
        scene.choices
          .filter((c) => c.next_scene_id)
          .map((choice) => ({
            id: choice.id,
            source: scene.id,
            target: choice.next_scene_id!,
            sourceHandle: choice.id,
            type: "noodle",
            label: choice.text || undefined,
            animated: false,
          }))
      ),
    [story.scenes]
  )

  const [nodes, setNodes, onNodesChange] = useNodesState(buildNodes())
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildEdges())

  // Sync nodes/edges when story changes
  useEffect(() => {
    setNodes(buildNodes())
  }, [story.scenes, selectedSceneId, buildNodes, setNodes])

  useEffect(() => {
    setEdges(buildEdges())
  }, [story.scenes, buildEdges, setEdges])

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return

      // If sourceHandle is a choice ID, update that choice's next_scene_id
      if (connection.sourceHandle) {
        dispatch({
          type: "UPDATE_CHOICE",
          payload: {
            id: connection.sourceHandle,
            updates: { next_scene_id: connection.target },
          },
        })
      }
    },
    [dispatch]
  )

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      dispatch({ type: "SELECT_SCENE", payload: node.id })
    },
    [dispatch]
  )

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      dispatch({
        type: "UPDATE_SCENE_POSITION",
        payload: { id: node.id, x: node.position.x, y: node.position.y },
      })
    },
    [dispatch]
  )

  const onPaneClick = useCallback(() => {
    dispatch({ type: "SELECT_SCENE", payload: null })
  }, [dispatch])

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
      position_x: 150 + (sceneCount % 3) * 320,
      position_y: 100 + Math.floor(sceneCount / 3) * 280,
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
    <div className="relative size-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={onPaneClick}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={{
          stroke: "oklch(0.446 0.213 271.2)",
          strokeWidth: 2.5,
          strokeDasharray: "6 3",
        }}
        defaultEdgeOptions={{
          type: "noodle",
        }}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        snapToGrid
        snapGrid={[16, 16]}
      >
        <Controls
          showInteractive={false}
          className="!rounded-lg !border-none !shadow-ambient"
        />
        <MiniMap
          nodeColor={() => "oklch(0.446 0.213 271.2 / 40%)"}
          maskColor="oklch(0.977 0.002 247 / 80%)"
          className="!rounded-lg !border-none !shadow-ambient"
          pannable
          zoomable
        />
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.5}
          color="oklch(0.446 0.213 271.2 / 10%)"
        />
      </ReactFlow>

      {/* Floating add button — FigJam style */}
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <Button
          onClick={handleAddScene}
          className="gradient-primary shadow-ambient-lg"
          size="lg"
        >
          <PlusIcon data-icon="inline-start" />
          {t.editor.addScene}
        </Button>
      </div>
    </div>
  )
}
