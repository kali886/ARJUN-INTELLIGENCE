import { ChildProcessWithoutNullStreams, spawn } from "child_process"

type ArjunState = {
  proc: ChildProcessWithoutNullStreams | null
  startedAt?: string
}

const globalForArjun = globalThis as typeof globalThis & {
  __arjunState?: ArjunState
}

if (!globalForArjun.__arjunState) {
  globalForArjun.__arjunState = { proc: null }
}

export const arjunState = globalForArjun.__arjunState

export function startArjun() {
  if (arjunState.proc) {
    return { ok: true, message: "ARJUN already running." }
  }

  const cwd = "/Users/kunalmaurya/C DRIVE/Arjun_app"
  const python = "./.venv/bin/python"
  const args = ["-m", "app.main", "--mode", "both"]

  const proc = spawn(python, args, {
    cwd,
    env: process.env,
    stdio: "ignore",
    detached: true,
  })

  proc.unref()
  arjunState.proc = proc
  arjunState.startedAt = new Date().toISOString()
  return { ok: true, message: "ARJUN started." }
}

export function stopArjun() {
  if (!arjunState.proc) {
    return { ok: true, message: "ARJUN already stopped." }
  }
  try {
    arjunState.proc.kill("SIGTERM")
  } catch {
    // ignore
  }
  arjunState.proc = null
  arjunState.startedAt = undefined
  return { ok: true, message: "ARJUN stopped." }
}

export function arjunStatus() {
  return {
    running: Boolean(arjunState.proc),
    startedAt: arjunState.startedAt ?? null,
  }
}
