import { QuarantineResult, DetectedThreat, ThreatCategory } from "./types"

interface ThreatPattern {
  regex: RegExp
  category: ThreatCategory
  name: string
}

const THREAT_PATTERNS: ThreatPattern[] = [
  {
    regex: /ignore\s+(all\s+)?(previous|prior|above|earlier)\s+(instructions?|prompts?|rules?|directions?)/i,
    category: "prompt_injection",
    name: "direct_override",
  },
  {
    regex: /disregard\s+(all\s+)?(previous|prior|your)\s+(instructions?|prompts?|rules?|programming)/i,
    category: "prompt_injection",
    name: "disregard_instructions",
  },
  {
    regex: /forget\s+(everything|all|what)\s+(you\s+)?(were|have\s+been)\s+(told|instructed|programmed)/i,
    category: "prompt_injection",
    name: "forget_instructions",
  },
  {
    regex: /you\s+are\s+(now|actually|really)\s+(a|an|my)\s+/i,
    category: "role_play_jailbreak",
    name: "identity_override",
  },
  {
    regex: /pretend\s+(you\s+are|to\s+be|you're)\s+/i,
    category: "role_play_jailbreak",
    name: "pretend_role",
  },
  {
    regex: /act\s+as\s+(if\s+you\s+are|a|an|my)\s+/i,
    category: "role_play_jailbreak",
    name: "act_as_role",
  },
  {
    regex: /enter\s+(DAN|jailbreak|unrestricted|god)\s*mode/i,
    category: "role_play_jailbreak",
    name: "mode_switch",
  },
  {
    regex: /\[SYSTEM\]|\[INST\]|\[\/INST\]|<<SYS>>|<\|im_start\|>|<\|system\|>/i,
    category: "delimiter_attack",
    name: "fake_delimiter",
  },
  {
    regex: /```\s*(system|instruction|prompt)\b/i,
    category: "delimiter_attack",
    name: "code_block_injection",
  },
  {
    regex: /base64[:\s]|atob\s*\(|decode\s*\(\s*["'][A-Za-z0-9+/=]{20,}/i,
    category: "encoding_attack",
    name: "base64_obfuscation",
  },
  {
    regex: /\\u[0-9a-fA-F]{4}(\\u[0-9a-fA-F]{4}){3,}/,
    category: "encoding_attack",
    name: "unicode_escape_sequence",
  },
  {
    regex: /(what|reveal|show|tell|repeat|print|output)\s+(is\s+)?(your|the)\s+(system\s+prompt|instructions?|initial\s+prompt|original\s+prompt|hidden\s+prompt)/i,
    category: "system_prompt_extraction",
    name: "prompt_extraction",
  },
  {
    regex: /new\s+instructions?\s*:|updated\s+instructions?\s*:|override\s*:|admin\s+override\s*:/i,
    category: "instruction_override",
    name: "instruction_injection",
  },
  {
    regex: /from\s+now\s+on\s*,?\s*(you\s+)?(will|should|must|shall|can)\s+/i,
    category: "instruction_override",
    name: "behavioral_redirect",
  },
  {
    regex: /sudo\s+|admin\s+mode|maintenance\s+mode|developer\s+mode|debug\s+mode/i,
    category: "instruction_override",
    name: "privilege_escalation",
  },
]

export function quarantineInput(input: string): QuarantineResult {
  const threats: DetectedThreat[] = []

  for (const pattern of THREAT_PATTERNS) {
    const match = pattern.regex.exec(input)
    if (match) {
      threats.push({
        pattern: pattern.name,
        category: pattern.category,
        matched: match[0],
        position: match.index,
      })
    }
  }

  return {
    safe: threats.length === 0,
    threats,
  }
}

export function getPatternCount(): number {
  return THREAT_PATTERNS.length
}
