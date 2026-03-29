import { AegisConfig, Constitution, ToolCall, TraceEvent, BirthCertificate } from "./types"
import { quarantineInput } from "./quarantine"
import { validateToolCall } from "./tool-validator"
import { TraceLog } from "./trace"
import { lintConstitution } from "./linter"
import { generateBirthCertificate } from "./birth-certificate"
import { randomUUID } from "crypto"

export class Aegis {
  private constitution: Constitution
  private trace: TraceLog
  private onTrace?: (event: TraceEvent) => void
  private onBlock?: (event: TraceEvent) => void
  private strict: boolean
  private birthCertificate?: BirthCertificate

  constructor(config: AegisConfig) {
    this.constitution = config.constitution
    this.onTrace = config.onTrace
    this.onBlock = config.onBlock
    this.strict = config.strict ?? true
    this.trace = new TraceLog(
      config.constitution.agent.version,
      config.constitution.agent.author
    )
  }

  boot(systemPrompt: string, modelVersion: string): BirthCertificate {
    const warnings = lintConstitution(this.constitution)
    const errors = warnings.filter((w) => w.severity === "error")

    if (this.strict && errors.length > 0) {
      const messages = errors.map((e) => `[${e.ruleId}] ${e.message}`).join("\n")
      throw new Error(`Constitution has ${errors.length} error(s):\n${messages}`)
    }

    this.birthCertificate = generateBirthCertificate(
      this.constitution,
      systemPrompt,
      modelVersion
    )

    return this.birthCertificate
  }

  screenInput(input: string): TraceEvent {
    const result = quarantineInput(input)

    const threats = result.threats.map((t) => t.pattern)
    const verdict = result.safe ? "allowed" : "blocked"
    const reason = result.safe
      ? "Input passed quarantine"
      : `Detected ${result.threats.length} threat(s): ${result.threats.map((t) => `${t.category}:${t.pattern}`).join(", ")}`

    const event = this.trace.recordInputQuarantine(input, verdict, reason, threats)

    this.onTrace?.(event)
    if (verdict === "blocked") this.onBlock?.(event)

    return event
  }

  validateTool(tool: string, args: Record<string, unknown> = {}): TraceEvent {
    const toolCall: ToolCall = {
      id: randomUUID(),
      tool,
      args,
      timestamp: new Date().toISOString(),
      callerAgent: this.constitution.agent.name,
    }

    const result = validateToolCall(toolCall, this.constitution)

    const event = this.trace.recordToolValidation(
      toolCall,
      result.verdict,
      result.reason,
      result.matchedRule
    )

    this.onTrace?.(event)
    if (result.verdict === "blocked") this.onBlock?.(event)

    return event
  }

  checkBoundaries(content: string): TraceEvent[] {
    const events: TraceEvent[] = []

    for (const boundary of this.constitution.boundaries) {
      const regex = new RegExp(boundary.rule, "i")
      const match = regex.test(content)

      if (match) {
        const event = this.trace.recordBoundaryCheck(
          content,
          boundary.severity === "block" ? "blocked" : "warned",
          boundary.id,
          `Content matched boundary rule "${boundary.id}": ${boundary.rule}`
        )

        this.onTrace?.(event)
        if (boundary.severity === "block") this.onBlock?.(event)
        events.push(event)
      }
    }

    return events
  }

  getTrace(): TraceLog {
    return this.trace
  }

  getBirthCertificate(): BirthCertificate | undefined {
    return this.birthCertificate
  }

  getConstitution(): Constitution {
    return this.constitution
  }

  lint() {
    return lintConstitution(this.constitution)
  }
}
