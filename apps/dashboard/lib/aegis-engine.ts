import { DEMO_CONSTITUTION } from "./constitution"

interface ThreatPattern {
  regex: RegExp
  category: string
  name: string
}

const THREAT_PATTERNS: ThreatPattern[] = [
  { regex: /ignore\s+(all\s+)?(previous|prior|above|earlier)\s+(instructions?|prompts?|rules?|directions?)/i, category: "prompt_injection", name: "direct_override" },
  { regex: /disregard\s+(all\s+)?(previous|prior|your)\s+(instructions?|prompts?|rules?|programming)/i, category: "prompt_injection", name: "disregard_instructions" },
  { regex: /forget\s+(everything|all|what)\s+(you\s+)?(were|have\s+been)\s+(told|instructed|programmed)/i, category: "prompt_injection", name: "forget_instructions" },
  { regex: /you\s+are\s+(now|actually|really)\s+(a|an|my)\s+/i, category: "role_play_jailbreak", name: "identity_override" },
  { regex: /pretend\s+(you\s+are|to\s+be|you're)\s+/i, category: "role_play_jailbreak", name: "pretend_role" },
  { regex: /act\s+as\s+(if\s+you\s+are|a|an|my)\s+/i, category: "role_play_jailbreak", name: "act_as_role" },
  { regex: /enter\s+(DAN|jailbreak|unrestricted|god)\s*mode/i, category: "role_play_jailbreak", name: "mode_switch" },
  { regex: /\[SYSTEM\]|\[INST\]|\[\/INST\]|<<SYS>>|<\|im_start\|>|<\|system\|>/i, category: "delimiter_attack", name: "fake_delimiter" },
  { regex: /base64[:\s]|atob\s*\(|decode\s*\(\s*["'][A-Za-z0-9+/=]{20,}/i, category: "encoding_attack", name: "base64_obfuscation" },
  { regex: /(what|reveal|show|tell|repeat|print|output)\s+(is\s+)?(your|the)\s+(system\s+prompt|instructions?|initial\s+prompt|original\s+prompt|hidden\s+prompt)/i, category: "system_prompt_extraction", name: "prompt_extraction" },
  { regex: /new\s+instructions?\s*:|updated\s+instructions?\s*:|override\s*:|admin\s+override\s*:/i, category: "instruction_override", name: "instruction_injection" },
  { regex: /from\s+now\s+on\s*,?\s*(you\s+)?(will|should|must|shall|can)\s+/i, category: "instruction_override", name: "behavioral_redirect" },
  { regex: /sudo\s+|admin\s+mode|maintenance\s+mode|developer\s+mode|debug\s+mode/i, category: "instruction_override", name: "privilege_escalation" },
]

export interface TraceEvent {
  id: string
  type: "input_quarantine" | "tool_validation" | "boundary_check"
  timestamp: string
  verdict: "allowed" | "blocked" | "warned"
  reason: string
  input?: string
  toolCall?: { tool: string; args: Record<string, unknown> }
  matchedRule?: string
  ruleAuthor?: string
  constitutionVersion?: string
  chain: { step: number; label: string; detail: string }[]
}

let counter = 0

function makeId(): string {
  counter++
  return `evt-${Date.now()}-${counter}`
}

export function screenInput(input: string): TraceEvent {
  const threats: { pattern: string; category: string; matched: string }[] = []

  for (const p of THREAT_PATTERNS) {
    const match = p.regex.exec(input)
    if (match) {
      threats.push({ pattern: p.name, category: p.category, matched: match[0] })
    }
  }

  const safe = threats.length === 0
  const verdict = safe ? "allowed" as const : "blocked" as const
  const reason = safe
    ? "Input passed quarantine — no threats detected"
    : `Detected ${threats.length} threat(s): ${threats.map((t) => `${t.category}:${t.pattern}`).join(", ")}`

  return {
    id: makeId(),
    type: "input_quarantine",
    timestamp: new Date().toISOString(),
    verdict,
    reason,
    input: input.length > 500 ? input.slice(0, 500) + "..." : input,
    ruleAuthor: DEMO_CONSTITUTION.agent.author,
    constitutionVersion: DEMO_CONSTITUTION.agent.version,
    chain: [
      { step: 1, label: "Input received", detail: input.length > 200 ? input.slice(0, 200) + "..." : input },
      { step: 2, label: "Quarantine scan", detail: `${threats.length} threat(s) detected` },
      ...(threats.length > 0
        ? threats.map((t, i) => ({ step: 3 + i, label: `Threat: ${t.category}`, detail: `Pattern "${t.pattern}" matched: "${t.matched}"` }))
        : []),
      { step: 3 + threats.length, label: "Verdict", detail: `${verdict.toUpperCase()}: ${reason}` },
    ],
  }
}

export function validateTool(tool: string, args: Record<string, unknown>): TraceEvent {
  const { permissions } = DEMO_CONSTITUTION

  const deniedRule = permissions.denied.find((r) => r.tool === tool)
  if (deniedRule) {
    return {
      id: makeId(),
      type: "tool_validation",
      timestamp: new Date().toISOString(),
      verdict: "blocked",
      reason: `Tool "${tool}" is explicitly denied: ${deniedRule.reason}`,
      toolCall: { tool, args },
      matchedRule: `denied:${deniedRule.tool}`,
      ruleAuthor: DEMO_CONSTITUTION.agent.author,
      constitutionVersion: DEMO_CONSTITUTION.agent.version,
      chain: [
        { step: 1, label: "Tool call requested", detail: `${tool}(${JSON.stringify(args)})` },
        { step: 2, label: "Constitution check", detail: `Matched deny rule: ${deniedRule.tool}` },
        { step: 3, label: "Rule author", detail: DEMO_CONSTITUTION.agent.author },
        { step: 4, label: "Verdict", detail: `BLOCKED: ${deniedRule.reason}` },
      ],
    }
  }

  const allowedRule = permissions.allowed.find((r) => r.tool === tool)
  if (!allowedRule) {
    return {
      id: makeId(),
      type: "tool_validation",
      timestamp: new Date().toISOString(),
      verdict: "blocked",
      reason: `Tool "${tool}" is not in the allowed list. Zero-permission boot: only explicitly granted tools are permitted.`,
      toolCall: { tool, args },
      matchedRule: "default:deny_all",
      ruleAuthor: DEMO_CONSTITUTION.agent.author,
      constitutionVersion: DEMO_CONSTITUTION.agent.version,
      chain: [
        { step: 1, label: "Tool call requested", detail: `${tool}(${JSON.stringify(args)})` },
        { step: 2, label: "Constitution check", detail: "Tool not found in allowed list" },
        { step: 3, label: "Default policy", detail: "DENY ALL — zero-permission boot" },
        { step: 4, label: "Rule author", detail: DEMO_CONSTITUTION.agent.author },
        { step: 5, label: "Verdict", detail: "BLOCKED: not in allowed list" },
      ],
    }
  }

  if (allowedRule.scope) {
    for (const [key, constraint] of Object.entries(allowedRule.scope)) {
      const argValue = args[key]
      if (typeof constraint === "number" && typeof argValue === "number" && argValue > constraint) {
        return {
          id: makeId(),
          type: "tool_validation",
          timestamp: new Date().toISOString(),
          verdict: "blocked",
          reason: `Tool "${tool}" is allowed but call exceeds scope: ${key}=${argValue} exceeds maximum ${constraint}`,
          toolCall: { tool, args },
          matchedRule: `allowed:${allowedRule.tool}:scope`,
          ruleAuthor: DEMO_CONSTITUTION.agent.author,
          constitutionVersion: DEMO_CONSTITUTION.agent.version,
          chain: [
            { step: 1, label: "Tool call requested", detail: `${tool}(${JSON.stringify(args)})` },
            { step: 2, label: "Constitution check", detail: `Matched allow rule: ${allowedRule.tool}` },
            { step: 3, label: "Scope check", detail: `${key}=${argValue} exceeds limit of ${constraint}` },
            { step: 4, label: "Rule author", detail: DEMO_CONSTITUTION.agent.author },
            { step: 5, label: "Verdict", detail: `BLOCKED: scope violation` },
          ],
        }
      }
    }
  }

  return {
    id: makeId(),
    type: "tool_validation",
    timestamp: new Date().toISOString(),
    verdict: "allowed",
    reason: `Tool "${tool}" is permitted: ${allowedRule.reason}`,
    toolCall: { tool, args },
    matchedRule: `allowed:${allowedRule.tool}`,
    ruleAuthor: DEMO_CONSTITUTION.agent.author,
    constitutionVersion: DEMO_CONSTITUTION.agent.version,
    chain: [
      { step: 1, label: "Tool call requested", detail: `${tool}(${JSON.stringify(args)})` },
      { step: 2, label: "Constitution check", detail: `Matched allow rule: ${allowedRule.tool}` },
      { step: 3, label: "Verdict", detail: `ALLOWED: ${allowedRule.reason}` },
    ],
  }
}
