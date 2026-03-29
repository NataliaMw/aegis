import { TraceEvent, TraceLink, TraceVerdict, ToolCall } from "./types"
import { randomUUID } from "crypto"

export class TraceLog {
  private events: TraceEvent[] = []
  private constitutionVersion: string
  private ruleAuthor: string

  constructor(constitutionVersion: string, ruleAuthor: string) {
    this.constitutionVersion = constitutionVersion
    this.ruleAuthor = ruleAuthor
  }

  recordInputQuarantine(
    input: string,
    verdict: TraceVerdict,
    reason: string,
    threats: string[] = []
  ): TraceEvent {
    const chain: TraceLink[] = [
      { step: 1, label: "Input received", detail: truncate(input, 200) },
      { step: 2, label: "Quarantine scan", detail: `${threats.length} threat(s) detected` },
      { step: 3, label: "Verdict", detail: `${verdict}: ${reason}` },
    ]

    const event: TraceEvent = {
      id: randomUUID(),
      type: "input_quarantine",
      timestamp: new Date().toISOString(),
      verdict,
      input: truncate(input, 500),
      reason,
      ruleAuthor: this.ruleAuthor,
      constitutionVersion: this.constitutionVersion,
      chain,
    }

    this.events.push(event)
    return event
  }

  recordToolValidation(
    toolCall: ToolCall,
    verdict: TraceVerdict,
    reason: string,
    matchedRule?: string
  ): TraceEvent {
    const chain: TraceLink[] = [
      { step: 1, label: "Tool call requested", detail: `${toolCall.tool}(${JSON.stringify(toolCall.args)})` },
      { step: 2, label: "Constitution check", detail: `Rule: ${matchedRule || "default:deny_all"}` },
      { step: 3, label: "Author", detail: `Authorized by: ${this.ruleAuthor}` },
      { step: 4, label: "Verdict", detail: `${verdict}: ${reason}` },
    ]

    const event: TraceEvent = {
      id: randomUUID(),
      type: "tool_validation",
      timestamp: new Date().toISOString(),
      verdict,
      toolCall,
      matchedRule,
      ruleAuthor: this.ruleAuthor,
      constitutionVersion: this.constitutionVersion,
      reason,
      chain,
    }

    this.events.push(event)
    return event
  }

  recordBoundaryCheck(
    input: string,
    verdict: TraceVerdict,
    boundaryId: string,
    reason: string
  ): TraceEvent {
    const chain: TraceLink[] = [
      { step: 1, label: "Content check", detail: truncate(input, 200) },
      { step: 2, label: "Boundary rule", detail: boundaryId },
      { step: 3, label: "Verdict", detail: `${verdict}: ${reason}` },
    ]

    const event: TraceEvent = {
      id: randomUUID(),
      type: "boundary_check",
      timestamp: new Date().toISOString(),
      verdict,
      input: truncate(input, 500),
      matchedRule: boundaryId,
      ruleAuthor: this.ruleAuthor,
      constitutionVersion: this.constitutionVersion,
      reason,
      chain,
    }

    this.events.push(event)
    return event
  }

  getEvents(): TraceEvent[] {
    return [...this.events]
  }

  getBlocked(): TraceEvent[] {
    return this.events.filter((e) => e.verdict === "blocked")
  }

  getStats() {
    const total = this.events.length
    const blocked = this.events.filter((e) => e.verdict === "blocked").length
    const allowed = this.events.filter((e) => e.verdict === "allowed").length
    const warned = this.events.filter((e) => e.verdict === "warned").length

    return { total, blocked, allowed, warned }
  }

  toJSON() {
    return {
      constitutionVersion: this.constitutionVersion,
      ruleAuthor: this.ruleAuthor,
      events: this.events,
      stats: this.getStats(),
    }
  }

  clear() {
    this.events = []
  }
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + "..."
}
