import { createHash } from "crypto"
import { BirthCertificate, Constitution } from "./types"

export function generateBirthCertificate(
  constitution: Constitution,
  systemPrompt: string,
  modelVersion: string
): BirthCertificate {
  const constitutionHash = hashObject(constitution)
  const systemPromptHash = hashString(systemPrompt)

  const toolsRegistered = constitution.permissions.allowed.map((r) => r.tool)

  return {
    agentId: `aegis-${hashString(constitution.agent.name + constitution.agent.version).slice(0, 12)}`,
    constitution,
    createdAt: new Date().toISOString(),
    systemPromptHash,
    modelVersion,
    toolsRegistered,
    constitutionHash,
  }
}

function hashString(input: string): string {
  return createHash("sha256").update(input).digest("hex")
}

function hashObject(obj: unknown): string {
  return hashString(JSON.stringify(obj))
}
