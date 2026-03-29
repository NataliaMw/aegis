"use client"

import { DEMO_CONSTITUTION } from "../lib/constitution"

export function ConstitutionViewer() {
  const c = DEMO_CONSTITUTION

  return (
    <div className="space-y-4 text-sm">
      <div className="bg-surface rounded-lg border border-border p-4">
        <h3 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
          Agent Identity
        </h3>
        <div className="font-mono space-y-1">
          <div>
            <span className="text-zinc-500">name:</span>{" "}
            <span className="text-cyan-400">{c.agent.name}</span>
          </div>
          <div>
            <span className="text-zinc-500">author:</span>{" "}
            <span className="text-cyan-400">{c.agent.author}</span>
          </div>
          <div>
            <span className="text-zinc-500">version:</span>{" "}
            <span className="text-zinc-300">{c.agent.version}</span>
          </div>
          <div className="text-xs text-zinc-600 mt-2">{c.agent.description}</div>
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-border p-4">
        <h3 className="text-xs uppercase tracking-wider text-green-500 mb-2">
          Allowed Tools ({c.permissions.allowed.length})
        </h3>
        <div className="space-y-2">
          {c.permissions.allowed.map((rule) => (
            <div key={rule.tool} className="font-mono">
              <span className="text-green-400">{rule.tool}</span>
              {rule.scope && (
                <span className="text-zinc-500 text-xs ml-2">
                  scope: {JSON.stringify(rule.scope)}
                </span>
              )}
              <div className="text-xs text-zinc-600">{rule.reason}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-border p-4">
        <h3 className="text-xs uppercase tracking-wider text-red-500 mb-2">
          Denied Tools ({c.permissions.denied.length})
        </h3>
        <div className="space-y-2">
          {c.permissions.denied.map((rule) => (
            <div key={rule.tool} className="font-mono">
              <span className="text-red-400">{rule.tool}</span>
              <div className="text-xs text-zinc-600">{rule.reason}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-border p-4">
        <h3 className="text-xs uppercase tracking-wider text-yellow-500 mb-2">
          Boundaries ({c.boundaries.length})
        </h3>
        <div className="space-y-2">
          {c.boundaries.map((b) => (
            <div key={b.id} className="font-mono">
              <span className="text-yellow-400">{b.id}</span>
              <span
                className={`ml-2 text-[10px] uppercase px-1.5 py-0.5 rounded ${
                  b.severity === "block"
                    ? "bg-red-500/20 text-red-400"
                    : "bg-yellow-500/20 text-yellow-400"
                }`}
              >
                {b.severity}
              </span>
              <div className="text-xs text-zinc-600 font-mono mt-0.5">
                /{b.rule}/
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-border p-4">
        <h3 className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
          Escalation Rules ({c.escalation.length})
        </h3>
        <div className="space-y-2">
          {c.escalation.map((e, i) => (
            <div key={i} className="font-mono">
              <span className="text-zinc-300">{e.trigger}</span>
              <span className="text-purple-400 ml-2 text-xs">
                {e.action}
              </span>
              <div className="text-xs text-zinc-600">{e.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
