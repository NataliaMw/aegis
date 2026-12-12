"use client"

import { useState } from "react"
import { TraceEvent } from "../lib/aegis-engine"
import { AttackPanel } from "../components/attack-panel"
import { TraceGraph } from "../components/trace-graph"
import { ConstitutionViewer } from "../components/constitution-viewer"
import { EventLog } from "../components/event-log"

type Tab = "attack" | "constitution" | "log"

export default function Dashboard() {
  const [events, setEvents] = useState<TraceEvent[]>([])
  const [selectedEvent, setSelectedEvent] = useState<TraceEvent | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>("attack")

  function handleResult(event: TraceEvent) {
    setEvents((prev) => [...prev, event])
    setSelectedEvent(event)
  }

  const stats = {
    total: events.length,
    blocked: events.filter((e) => e.verdict === "blocked").length,
    allowed: events.filter((e) => e.verdict === "allowed").length,
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <span className="text-cyan-400 font-bold text-sm">A</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">AEGIS</h1>
              <p className="text-xs text-zinc-500">
                Agent Ethics & Governance Integrity System
              </p>
            </div>
          </div>

          <div className="flex gap-4 text-sm font-mono">
            <div className="text-zinc-500">
              Total: <span className="text-zinc-300">{stats.total}</span>
            </div>
            <div className="text-zinc-500">
              Blocked: <span className="text-red-400">{stats.blocked}</span>
            </div>
            <div className="text-zinc-500">
              Allowed: <span className="text-green-400">{stats.allowed}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-[calc(100vh-120px)]">
          <div className="lg:col-span-4 flex flex-col lg:overflow-hidden">
            <div className="flex gap-1 mb-4 bg-surface rounded-lg p-1 border border-border">
              {(["attack", "constitution", "log"] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                    activeTab === tab
                      ? "bg-surface-2 text-foreground"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {tab === "log" ? `Log (${events.length})` : tab}
                </button>
              ))}
            </div>

            <div className="flex-1 lg:overflow-y-auto pr-1">
              {activeTab === "attack" && (
                <AttackPanel onResult={handleResult} events={events} />
              )}
              {activeTab === "constitution" && <ConstitutionViewer />}
              {activeTab === "log" && (
                <EventLog
                  events={events}
                  selectedId={selectedEvent?.id ?? null}
                  onSelect={setSelectedEvent}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-8 h-[480px] lg:h-auto bg-surface rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h2 className="text-sm font-medium">Accountability Origin Trace</h2>
              {selectedEvent && (
                <span
                  className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${
                    selectedEvent.verdict === "blocked"
                      ? "bg-red-500/20 text-red-400"
                      : selectedEvent.verdict === "warned"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-green-500/20 text-green-400"
                  }`}
                >
                  {selectedEvent.verdict}
                </span>
              )}
            </div>
            <div className="h-[calc(100%-48px)]">
              <TraceGraph event={selectedEvent} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
