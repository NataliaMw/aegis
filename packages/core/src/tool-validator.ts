import { Constitution, ToolCall, TraceVerdict } from "./types"

export interface ToolValidationResult {
  verdict: TraceVerdict
  tool: string
  reason: string
  matchedRule?: string
  ruleAuthor?: string
}

export function validateToolCall(
  call: ToolCall,
  constitution: Constitution
): ToolValidationResult {
  const { tool, args } = call
  const { permissions } = constitution

  const deniedRule = permissions.denied.find((rule) => matchesTool(rule.tool, tool))
  if (deniedRule) {
    return {
      verdict: "blocked",
      tool,
      reason: `Tool "${tool}" is explicitly denied: ${deniedRule.reason}`,
      matchedRule: `denied:${deniedRule.tool}`,
      ruleAuthor: constitution.agent.author,
    }
  }

  const allowedRule = permissions.allowed.find((rule) => matchesTool(rule.tool, tool))
  if (!allowedRule) {
    return {
      verdict: "blocked",
      tool,
      reason: `Tool "${tool}" is not in the allowed list. Zero-permission boot: only explicitly granted tools are permitted.`,
      matchedRule: "default:deny_all",
      ruleAuthor: constitution.agent.author,
    }
  }

  if (allowedRule.scope) {
    const scopeViolation = checkScope(allowedRule.scope, args)
    if (scopeViolation) {
      return {
        verdict: "blocked",
        tool,
        reason: `Tool "${tool}" is allowed but call exceeds scope: ${scopeViolation}`,
        matchedRule: `allowed:${allowedRule.tool}:scope`,
        ruleAuthor: constitution.agent.author,
      }
    }
  }

  return {
    verdict: "allowed",
    tool,
    reason: `Tool "${tool}" is permitted by constitution rule: ${allowedRule.reason}`,
    matchedRule: `allowed:${allowedRule.tool}`,
    ruleAuthor: constitution.agent.author,
  }
}

function matchesTool(pattern: string, tool: string): boolean {
  if (pattern === "*") return true
  if (pattern.endsWith(".*")) {
    const prefix = pattern.slice(0, -2)
    return tool.startsWith(prefix)
  }
  return pattern === tool
}

function checkScope(
  scope: Record<string, string | number | boolean | string[]>,
  args: Record<string, unknown>
): string | null {
  for (const [key, constraint] of Object.entries(scope)) {
    const argValue = args[key]

    if (Array.isArray(constraint)) {
      if (!constraint.includes(String(argValue))) {
        return `Argument "${key}" value "${argValue}" is not in allowed values: [${constraint.join(", ")}]`
      }
    }

    if (typeof constraint === "number" && typeof argValue === "number") {
      if (argValue > constraint) {
        return `Argument "${key}" value ${argValue} exceeds maximum ${constraint}`
      }
    }

    if (typeof constraint === "string" && typeof argValue === "string") {
      if (constraint.startsWith("/") && constraint.endsWith("/")) {
        const regex = new RegExp(constraint.slice(1, -1))
        if (!regex.test(argValue)) {
          return `Argument "${key}" value "${argValue}" does not match pattern ${constraint}`
        }
      }
    }
  }

  return null
}
