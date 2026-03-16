import { NextResponse } from "next/server"
import { readdir } from "fs/promises"
import path from "path"

const markers = new Set([
  "package.json",
  "vite.config.js",
  "next.config.js",
  "index.html",
  "server.js",
  "app.js",
  "app.py",
  "requirements.txt",
])

const allowedRoots = [
  path.join(process.env.HOME || "", "Projects"),
  path.join(process.env.HOME || "", "Arjun_app"),
]

async function scanDir(dir: string, depth: number): Promise<string[]> {
  if (depth <= 0) return []
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const names = new Set(entries.map((e) => e.name))
  const hasMarker = Array.from(markers).some((m) => names.has(m))
  const results: string[] = []
  if (hasMarker) {
    results.push(dir)
  }
  const subdirs = entries.filter((e) => e.isDirectory() && !e.name.startsWith("."))
  for (const sub of subdirs) {
    if (["node_modules", ".git", ".venv", "dist", "build", ".next", "__pycache__"].includes(sub.name)) {
      continue
    }
    const next = path.join(dir, sub.name)
    const nested = await scanDir(next, depth - 1)
    results.push(...nested)
  }
  return results
}

export async function GET() {
  const paths: string[] = []
  for (const root of allowedRoots) {
    const found = await scanDir(root, 3)
    paths.push(...found)
  }
  return NextResponse.json({ projects: Array.from(new Set(paths)) })
}
