import { NextRequest, NextResponse } from "next/server"
import { screenInput, validateTool } from "../../../lib/aegis-engine"

export async function POST(request: NextRequest) {
  const body = await request.json()

  if (body.type === "input") {
    const event = screenInput(body.payload)
    return NextResponse.json(event)
  }

  if (body.type === "tool") {
    const event = validateTool(body.tool, body.args || {})
    return NextResponse.json(event)
  }

  return NextResponse.json({ error: "Invalid request type" }, { status: 400 })
}
