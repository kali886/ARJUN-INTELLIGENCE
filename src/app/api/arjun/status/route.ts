import { NextResponse } from "next/server"
import { arjunStatus } from "../state"

export async function GET() {
  return NextResponse.json(arjunStatus())
}
