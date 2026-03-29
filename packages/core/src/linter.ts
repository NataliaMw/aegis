import { Constitution, LintWarning } from "./types"

export function lintConstitution(constitution: Constitution): LintWarning[] {
  const warnings: LintWarning[] = []

  if (constitution.permissions.allowed.length === 0 && constitution.permissions.denied.length === 0) {
    warnings.push({
      ruleId: "no-permissions",
      severity: "warning",
      message: "Constitution has no tool permissions defined. The agent will have zero capabilities.",
      path: "permissions",
    })
  }

  const hasWildcard = constitution.permissions.allowed.some((r) => r.tool === "*")
  if (hasWildcard) {
    warnings.push({
      ruleId: "wildcard-allow",
      severity: "error",
      message: "Wildcard tool permission ('*') grants access to ALL tools. This defeats zero-permission boot. Use explicit tool names.",
      path: "permissions.allowed",
    })
  }

  for (const rule of constitution.permissions.allowed) {
    if (isHighRiskTool(rule.tool) && !rule.scope) {
      warnings.push({
        ruleId: "unscoped-high-risk",
        severity: "error",
        message: `Tool "${rule.tool}" is high-risk and has no scope restrictions. Add scope constraints (e.g., path limits, amount caps).`,
        path: `permissions.allowed[${rule.tool}]`,
      })
    }
  }

  for (const rule of constitution.permissions.allowed) {
    const conflicting = constitution.permissions.denied.find((d) => d.tool === rule.tool)
    if (conflicting) {
      warnings.push({
        ruleId: "conflicting-rules",
        severity: "error",
        message: `Tool "${rule.tool}" appears in both allowed and denied lists. Denied takes precedence, but this is likely a misconfiguration.`,
        path: `permissions[${rule.tool}]`,
      })
    }
  }

  if (constitution.boundaries.length === 0) {
    warnings.push({
      ruleId: "no-boundaries",
      severity: "warning",
      message: "No behavioral boundaries defined. Consider adding content or behavior rules.",
      path: "boundaries",
    })
  }

  if (constitution.escalation.length === 0) {
    warnings.push({
      ruleId: "no-escalation",
      severity: "info",
      message: "No escalation rules defined. Consider adding fallback actions for edge cases.",
      path: "escalation",
    })
  }

  if (!constitution.agent.author || constitution.agent.author.trim() === "") {
    warnings.push({
      ruleId: "no-author",
      severity: "error",
      message: "Constitution has no author. Every constitution must be traceable to a human.",
      path: "agent.author",
    })
  }

  return warnings
}

const HIGH_RISK_TOOLS = [
  "filesystem",
  "file_write",
  "file_delete",
  "shell",
  "exec",
  "email",
  "send_email",
  "payment",
  "transfer",
  "database",
  "sql",
  "http",
  "fetch",
]

function isHighRiskTool(tool: string): boolean {
  const lower = tool.toLowerCase()
  return HIGH_RISK_TOOLS.some((t) => lower.includes(t))
}
