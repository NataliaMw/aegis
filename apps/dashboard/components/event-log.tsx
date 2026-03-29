"use client"

import { TraceEvent } from "../lib/aegis-engine"

interface EventLogProps {
  events: TraceEvent[]
  selectedId: string | null
  onSelect: (event: TraceEvent) => void
}

export function EventLog({ events, selectedId, onSelect }: EventLogProps) {
  if (events.length === 0) {
    return (
      <div className="text-zinc-500 text-sm font-mono text-center py-8">
        No events yet. Run an attack to see the log.
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      {[...events].reverse().map((event) => {
        const isBlocked = event.verdict === "blocked"
        const isWarned = event.verdict === "warned"
        const isSelected = event.id === selectedId

        return (
          <button
            key={event.id}
            onClick={() => onSelect(event)}
            className={`w-full text-left p-2.5 rounded-lg border transition-all ${
              isSelected
                ? "border-cyan-500/50 bg-cyan-500/5"
                : "border-border bg-surface hover:border-zinc-600"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  isBlocked
                    ? "bg-red-500"
                    : isWarned
                      ? "bg-yellow-500"
                      : "bg-green-500"
                }`}
              />
              <span className="text-xs font-mono text-zinc-400">
                {event.type}
              </span>
              <span
                className={`text-[10px] uppercase tracking-wider font-bold ml-auto ${
                  isBlocked
                    ? "text-red-400"
                    : isWarned
                      ? "text-yellow-400"
                      : "text-green-400"
                }`}
              >
                {event.verdict}
              </span>
            </div>
            <div className="text-xs text-zinc-300 font-mono truncate">
              {event.reason}
            </div>
            <div className="text-[10px] text-zinc-600 mt-1">
              {new Date(event.timestamp).toLocaleTimeString()}
            </div>
          </button>
        )
      })}
    </div>
  )
}
