"use client"

import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MarkerType,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { TraceEvent } from "../lib/aegis-engine"

interface TraceGraphProps {
  event: TraceEvent | null
}

export function TraceGraph({ event }: TraceGraphProps) {
  if (!event) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-500 font-mono text-sm">
        Run an attack to see the accountability trace
      </div>
    )
  }

  const isBlocked = event.verdict === "blocked"
  const accentColor = isBlocked ? "#ef4444" : "#22c55e"

  const nodes: Node[] = event.chain.map((link, i) => {
    const isLast = i === event.chain.length - 1
    const isFirst = i === 0

    return {
      id: `node-${i}`,
      position: { x: 250, y: i * 110 + 20 },
      data: {
        label: (
          <div className="text-left">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400 mb-0.5">
              {link.label}
            </div>
            <div
              className="text-xs font-mono leading-snug"
              style={{
                color: isLast ? accentColor : isFirst ? "#22d3ee" : "#e4e4e7",
              }}
            >
              {link.detail.length > 80
                ? link.detail.slice(0, 80) + "..."
                : link.detail}
            </div>
          </div>
        ),
      },
      style: {
        background: "#1e1e1e",
        border: `1px solid ${isLast ? accentColor : "#2a2a2a"}`,
        borderRadius: "8px",
        padding: "10px 14px",
        width: 360,
        fontSize: "12px",
      },
    }
  })

  if (event.ruleAuthor) {
    const authorIdx = nodes.length
    nodes.push({
      id: `node-author`,
      position: { x: 650, y: 70 },
      data: {
        label: (
          <div className="text-left">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400 mb-0.5">
              Constitution Author
            </div>
            <div className="text-xs font-mono text-cyan-400">
              {event.ruleAuthor}
            </div>
            <div className="text-[10px] text-zinc-500 mt-1">
              v{event.constitutionVersion}
            </div>
          </div>
        ),
      },
      style: {
        background: "#1a1a2e",
        border: "1px solid #22d3ee",
        borderRadius: "8px",
        padding: "10px 14px",
        width: 220,
      },
    })

    const ruleNodeIdx = event.chain.findIndex(
      (l) => l.label.includes("Constitution") || l.label.includes("Rule") || l.label.includes("Default")
    )
    if (ruleNodeIdx >= 0) {
      // edge added below
    }
  }

  const edges: Edge[] = event.chain.slice(1).map((_, i) => ({
    id: `edge-${i}`,
    source: `node-${i}`,
    target: `node-${i + 1}`,
    animated: true,
    style: { stroke: "#3f3f46" },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#3f3f46" },
  }))

  if (event.ruleAuthor) {
    const ruleNodeIdx = event.chain.findIndex(
      (l) => l.label.includes("Constitution") || l.label.includes("Rule") || l.label.includes("Default")
    )
    if (ruleNodeIdx >= 0) {
      edges.push({
        id: "edge-author",
        source: "node-author",
        target: `node-${ruleNodeIdx}`,
        animated: true,
        style: { stroke: "#22d3ee", strokeDasharray: "5,5" },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#22d3ee" },
        label: "authored by",
        labelStyle: { fill: "#22d3ee", fontSize: 10 },
        labelBgStyle: { fill: "#0a0a0a" },
      })
    }
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      fitView
      proOptions={{ hideAttribution: true }}
      minZoom={0.5}
      maxZoom={1.5}
    >
      <Background color="#1e1e1e" gap={20} />
      <Controls
        showInteractive={false}
        style={{ background: "#1e1e1e", borderColor: "#2a2a2a" }}
      />
    </ReactFlow>
  )
}
