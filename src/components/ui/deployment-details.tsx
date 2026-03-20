"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

type Project = {
  id: string
  name: string
  repo_url: string
  status: string
  port: number | null
  public_url?: string | null
  created_at?: string
}

type EnvVar = {
  id: string
  key: string
  value: string
}

type LogEntry = {
  id: string
  stream: string
  message: string
  created_at: string
}

const statusClasses: Record<string, string> = {
  running: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  building: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  failed: "bg-red-500/15 text-red-300 border-red-500/30",
  stopped: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
}

export function DeploymentDetails({ projectId: providedId }: { projectId?: string | null }) {
  const params = useParams()
  const router = useRouter()
  const projectId = (providedId || (params?.id as string))?.toString()

  const [project, setProject] = useState<Project | null>(null)
  const [envVars, setEnvVars] = useState<EnvVar[]>([])
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)

  const loadProject = async () => {
    const res = await fetch(`/projects/${projectId}`, { cache: "no-store" })
    const data = (await res.json()) as { project?: Project }
    setProject(data.project || null)
  }

  const loadEnv = async () => {
    const res = await fetch(`/env/${projectId}`, { cache: "no-store" })
    const data = (await res.json()) as { vars?: EnvVar[] }
    setEnvVars(data.vars || [])
  }

  const loadLogs = async () => {
    const res = await fetch(`/logs/${projectId}`, { cache: "no-store" })
    const data = (await res.json()) as { logs?: LogEntry[] }
    setLogs(data.logs || [])
  }

  useEffect(() => {
    if (!projectId) return
    let interval: NodeJS.Timeout
    const init = async () => {
      setLoading(true)
      await Promise.all([loadProject(), loadEnv(), loadLogs()])
      setLoading(false)
      interval = setInterval(loadLogs, 2500)
    }
    init()
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [projectId])

  const handleRestart = async () => {
    if (!projectId) return
    await fetch(`/restart/${projectId}`, { method: "POST" })
    loadProject()
  }

  const handleStop = async () => {
    if (!projectId) return
    await fetch(`/stop/${projectId}`, { method: "POST" })
    loadProject()
  }

  const handleDelete = async () => {
    if (!projectId) return
    await fetch(`/project/${projectId}`, { method: "DELETE" })
    router.push("/sections/deployment")
  }

  const handleExpose = async () => {
    if (!projectId) return
    await fetch(`/expose/${projectId}`, { method: "POST" })
    loadProject()
  }

  const localUrl = project?.port ? `http://localhost:${project.port}` : "Not running"
  const publicUrl = project?.public_url || ""

  if (!projectId) {
    return (
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
        Select a deployment to view details.
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-semibold">{project?.name || "Deployment"}</h2>
            <p className="text-sm text-white/60">{project?.repo_url}</p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs ${
              statusClasses[project?.status || "stopped"]
            }`}
          >
            {project?.status || "unknown"}
          </span>
        </div>
        <div className="mt-4 text-sm text-white/60">URL: {localUrl}</div>
        {publicUrl && <div className="mt-2 text-sm text-emerald-300">Public URL: {publicUrl}</div>}
        <div className="mt-4 text-xs text-white/50">Created: {project?.created_at || "-"}</div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={handleExpose}
            className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-200"
          >
            Expose
          </button>
          <button
            onClick={handleRestart}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/80"
          >
            Restart
          </button>
          <button
            onClick={handleStop}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/80"
          >
            Stop
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs text-red-200"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-lg font-semibold">Environment Variables</h3>
          <div className="mt-4 space-y-3 text-sm text-white/70">
            {envVars.length === 0 && <p>No environment variables.</p>}
            {envVars.map((env) => (
              <div key={env.id} className="rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                <span className="text-white/50">{env.key}</span>
                <span className="ml-2 text-white">{env.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-lg font-semibold">Logs</h3>
          <div className="mt-4 h-72 overflow-y-auto rounded-xl border border-white/10 bg-black/60 p-4 font-mono text-xs text-white/80">
            {loading && <p>Loading logs...</p>}
            {!loading &&
              logs.map((log) => (
                <div key={log.id}>
                  <span className="text-white/50">[{log.stream}]</span> {log.message}
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
