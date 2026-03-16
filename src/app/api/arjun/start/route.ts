import { NextResponse } from "next/server"
import { startArjun } from "../state"

export async function POST() {
  const result = startArjun()
  return NextResponse.json(result)
}
