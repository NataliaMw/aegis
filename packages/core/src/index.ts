export { Aegis } from "./aegis"
export { quarantineInput, getPatternCount } from "./quarantine"
export { validateToolCall } from "./tool-validator"
export { TraceLog } from "./trace"
export { lintConstitution } from "./linter"
export { generateBirthCertificate } from "./birth-certificate"
export type {
  Constitution,
  AgentIdentity,
  ToolPermissions,
  ToolRule,
  Boundary,
  EscalationRule,
  BirthCertificate,
  ToolCall,
  TraceEvent,
  TraceLink,
  TraceVerdict,
  QuarantineResult,
  DetectedThreat,
  ThreatCategory,
  LintWarning,
  AegisConfig,
} from "./types"
