import { NextResponse } from "next/server"
import { stopArjun } from "../state"

export async function POST() {
  const result = stopArjun()
  return NextResponse.json(result)
}
