"use client"

import { memo } from "react"
import {
  BaseEdge,
  getBezierPath,
  type EdgeProps,
  EdgeLabelRenderer,
} from "@xyflow/react"

function NoodleEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  selected,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    curvature: 0.4,
  })

  return (
    <>
      {/* Shadow noodle for glow effect */}
      <BaseEdge
        id={`${id}-shadow`}
        path={edgePath}
        style={{
          stroke: selected ? "oklch(0.446 0.213 271.2)" : "oklch(0.446 0.213 271.2 / 30%)",
          strokeWidth: selected ? 6 : 4,
          filter: "blur(4px)",
          fill: "none",
        }}
      />
      {/* Main noodle */}
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? "oklch(0.446 0.213 271.2)" : "oklch(0.446 0.213 271.2 / 60%)",
          strokeWidth: 2.5,
          strokeLinecap: "round",
          fill: "none",
          transition: "stroke 150ms",
        }}
      />
      {/* Animated dot on the noodle */}
      <circle r="3" fill="oklch(0.446 0.213 271.2)" opacity={selected ? 1 : 0.6}>
        <animateMotion dur="2s" repeatCount="indefinite" path={edgePath} />
      </circle>
      {/* Label */}
      {label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-auto absolute rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            {label as string}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

export const NoodleEdge = memo(NoodleEdgeComponent)
