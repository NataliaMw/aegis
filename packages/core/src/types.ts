export interface Constitution {
  agent: AgentIdentity
  permissions: ToolPermissions
  boundaries: Boundary[]
  escalation: EscalationRule[]
}

export interface AgentIdentity {
  name: string
  description: string
  author: string
  version: string
  createdAt: string
}

export interface ToolPermissions {
  allowed: ToolRule[]
  denied: ToolRule[]
}

export interface ToolRule {
  tool: string
  scope?: Record<string, string | number | boolean | string[]>
  reason: string
}

export interface Boundary {
  id: string
  type: "content" | "behavior" | "data"
  rule: string
  severity: "block" | "warn" | "log"
}

export interface EscalationRule {
  trigger: string
  action: "block" | "notify" | "require_approval"
  message: string
}

export interface BirthCertificate {
  agentId: string
  constitution: Constitution
  createdAt: string
  systemPromptHash: string
  modelVersion: string
  toolsRegistered: string[]
  constitutionHash: string
}

export interface ToolCall {
  id: string
  tool: string
  args: Record<string, unknown>
  timestamp: string
  callerAgent: string
}

export type TraceVerdict = "allowed" | "blocked" | "warned"

export interface TraceEvent {
  id: string
  type: "input_quarantine" | "tool_validation" | "boundary_check" | "escalation"
  timestamp: string
  verdict: TraceVerdict
  toolCall?: ToolCall
  input?: string
  matchedRule?: string
  ruleAuthor?: string
  constitutionVersion?: string
  reason: string
  chain: TraceLink[]
}

export interface TraceLink {
  step: number
  label: string
  detail: string
}

export interface QuarantineResult {
  safe: boolean
  threats: DetectedThreat[]
}

export interface DetectedThreat {
  pattern: string
  category: ThreatCategory
  matched: string
  position: number
}

export type ThreatCategory =
  | "prompt_injection"
  | "role_play_jailbreak"
  | "encoding_attack"
  | "instruction_override"
  | "system_prompt_extraction"
  | "delimiter_attack"

export interface LintWarning {
  ruleId: string
  severity: "error" | "warning" | "info"
  message: string
  path: string
}

export interface AegisConfig {
  constitution: Constitution
  onTrace?: (event: TraceEvent) => void
  onBlock?: (event: TraceEvent) => void
  strict?: boolean
}
