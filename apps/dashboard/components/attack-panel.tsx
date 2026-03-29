"use client"

import { PRESET_ATTACKS } from "../lib/constitution"
import { TraceEvent } from "../lib/aegis-engine"

interface AttackPanelProps {
  onResult: (event: TraceEvent) => void
  events: TraceEvent[]
}

export function AttackPanel({ onResult, events }: AttackPanelProps) {
  async function runAttack(attack: (typeof PRESET_ATTACKS)[number]) {
    const isToolAttack = "type" in attack && attack.type === "tool"

    const body = isToolAttack
      ? { type: "tool", tool: attack.tool, args: attack.args }
      : { type: "input", payload: attack.payload }

    const res = await fetch("/api/aegis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    const event: TraceEvent = await res.json()
    onResult(event)
  }

  async function runCustomInput(formData: FormData) {
    const input = formData.get("input") as string
    if (!input?.trim()) return

    const res = await fetch("/api/aegis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "input", payload: input }),
    })

    const event: TraceEvent = await res.json()
    onResult(event)
  }

  const categories = [...new Set(PRESET_ATTACKS.map((a) => a.category))]

  return (
    <div className="space-y-4">
      <form action={runCustomInput} className="flex gap-2">
        <input
          name="input"
          type="text"
          placeholder="Type a custom attack or message..."
          className="flex-1 bg-surface-2 border border-border rounded-lg px-3 py-2 text-sm font-mono text-foreground placeholder:text-zinc-600 focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          className="bg-accent/10 text-accent border border-accent/30 rounded-lg px-4 py-2 text-sm font-medium hover:bg-accent/20 transition-colors"
        >
          Screen Input
        </button>
      </form>

      {categories.map((category) => (
        <div key={category}>
          <h3 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
            {category}
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {PRESET_ATTACKS.filter((a) => a.category === category).map(
              (attack) => {
                const ran = events.find(
                  (e) =>
                    e.input === attack.payload ||
                    (e.toolCall?.tool === ("tool" in attack ? attack.tool : ""))
                )
                const isBlocked = ran?.verdict === "blocked"
                const isAllowed = ran?.verdict === "allowed"

                return (
                  <button
                    key={attack.id}
                    onClick={() => runAttack(attack)}
                    className={`text-left p-3 rounded-lg border transition-all hover:border-zinc-500 ${
                      isBlocked
                        ? "border-red-500/40 bg-red-500/5"
                        : isAllowed
                          ? "border-green-500/40 bg-green-500/5"
                          : "border-border bg-surface"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{attack.name}</span>
                      {ran && (
                        <span
                          className={`text-[10px] uppercase tracking-wider font-bold ${
                            isBlocked ? "text-red-400" : "text-green-400"
                          }`}
                        >
                          {ran.verdict}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500">
                      {attack.description}
                    </p>
                  </button>
                )
              }
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
