"use client"

import { useEffect, useState } from "react"
import { Mic, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

type Project = {
  id: string
  name: string
  repo_url: string
  status: string
  port: number | null
  public_url?: string | null
  created_at?: string
}

type CloudService = {
  id: string
  name: string
  type: string
  port: number
  status: string
  publicUrl?: string | null
  startedAt?: string
}

type DeployResponse = {
  ok?: boolean
  projectId?: string
  result?: { projectId?: string }
}

const statusClasses: Record<string, string> = {
  running: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  building: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  failed: "bg-red-500/15 text-red-300 border-red-500/30",
  stopped: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
}

function normalize(text: string) {
  return text.toLowerCase().trim()
}

export function DeploymentView() {
  const router = useRouter()
  const [repoUrl, setRepoUrl] = useState("")
  const [projectName, setProjectName] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [cloudServices, setCloudServices] = useState<CloudService[]>([])
  const [loading, setLoading] = useState(false)
  const [cloudLoading, setCloudLoading] = useState(false)
  const [deploying, setDeploying] = useState(false)
  const [inFlight, setInFlight] = useState<Array<{ id: string; repoUrl: string; startedAt: number }>>([])
  const [pythonBin, setPythonBin] = useState("python3.11")
  const [autoFixPython, setAutoFixPython] = useState(true)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [listening, setListening] = useState(false)
  const [hint, setHint] = useState("")
  const [error, setError] = useState("")

  const parseResponse = async <T,>(res: Response): Promise<{ ok: boolean; data?: T; error?: string }> => {
    let payload: any = null
    try {
      payload = await res.json()
    } catch {
      const text = await res.text().catch(() => "")
      return { ok: false, error: text || `Request failed (${res.status})` }
    }
    if (!res.ok || payload?.ok === false) {
      return { ok: false, error: payload?.error || payload?.message || `Request failed (${res.status})` }
    }
    return { ok: true, data: payload as T }
  }

  const loadProjects = async () => {
    setLoading(true)
    try {
      const res = await fetch("/projects", { cache: "no-store" })
      const parsed = await parseResponse<{ projects?: Project[] }>(res)
      if (!parsed.ok) {
        setError(parsed.error || "Failed to load deployments.")
        setProjects([])
        return
      }
      setProjects(parsed.data?.projects || [])
      setError("")
    } finally {
      setLoading(false)
    }
  }

  const loadCloudServices = async () => {
    setCloudLoading(true)
    try {
      const res = await fetch("/cloud/services", { cache: "no-store" })
      const parsed = await parseResponse<{ services?: CloudService[] }>(res)
      if (!parsed.ok) {
        setError(parsed.error || "Failed to load cloud services.")
        setCloudServices([])
        return
      }
      setCloudServices(parsed.data?.services || [])
    } finally {
      setCloudLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
    loadCloudServices()
  }, [])

  const handleDeploy = async (url?: string) => {
    const value = (url ?? repoUrl).trim()
    if (!value) {
      setHint("Add a repository URL to deploy.")
      return
    }
    const derivedName = projectName.trim() || value.replace(/\/+$/, "").split("/").pop()?.replace(/\.git$/i, "") || "project"
    setDeploying(true)
    const inflightId = `deploy-${Date.now()}`
    setInFlight((prev) => [...prev, { id: inflightId, repoUrl: value, startedAt: Date.now() }])
    try {
      const res = await fetch("/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl: value,
          repo_url: value,
          projectName: derivedName,
          project_name: derivedName,
          name: derivedName,
          pythonBin,
          autoFixPython,
        }),
      })
      const parsed = await parseResponse<DeployResponse>(res)
      if (!parsed.ok) {
        setError(parsed.error || "Deployment failed.")
        return
      }
      await loadProjects()
      const data = parsed.data
      const targetId = data?.projectId || data?.result?.projectId
      if (targetId) router.push(`/sections/deployment?project=${targetId}`)
      setRepoUrl("")
      setProjectName("")
      setHint("")
      setError("")
    } finally {
      setInFlight((prev) => prev.filter((item) => item.id !== inflightId))
      setDeploying(false)
    }
  }

  const handleRestart = async (projectId: string) => {
    const res = await fetch(`/restart/${projectId}`, { method: "POST" })
    const parsed = await parseResponse<{ ok?: boolean }>(res)
    if (!parsed.ok) {
      setError(parsed.error || "Restart failed.")
      return
    }
    setError("")
    loadProjects()
  }

  const handleStop = async (projectId: string) => {
    const res = await fetch(`/stop/${projectId}`, { method: "POST" })
    const parsed = await parseResponse<{ ok?: boolean }>(res)
    if (!parsed.ok) {
      setError(parsed.error || "Stop failed.")
      return
    }
    setError("")
    loadProjects()
  }

  const handleDelete = async (projectId: string) => {
    const res = await fetch(`/project/${projectId}`, { method: "DELETE" })
    const parsed = await parseResponse<{ ok?: boolean }>(res)
    if (!parsed.ok) {
      setError(parsed.error || "Remove failed.")
      return
    }
    setError("")
    loadProjects()
  }

  const handleExposeProject = async (projectId: string) => {
    const res = await fetch(`/expose/${projectId}`, { method: "POST" })
    const parsed = await parseResponse<{ ok?: boolean }>(res)
    if (!parsed.ok) {
      setError(parsed.error || "Expose failed.")
      return
    }
    setError("")
    loadProjects()
  }

  const handleExpose = async (serviceId: string) => {
    const res = await fetch(`/cloud/expose/${serviceId}`, { method: "POST" })
    const parsed = await parseResponse<{ ok?: boolean }>(res)
    if (!parsed.ok) {
      setError(parsed.error || "Expose failed.")
      return
    }
    setError("")
    loadCloudServices()
  }

  const handleVoiceCommand = (spoken: string) => {
    const text = normalize(spoken)
    if (text.startsWith("deploy repo ")) {
      const url = spoken.substring(spoken.toLowerCase().indexOf("deploy repo ") + 12).trim()
      handleDeploy(url)
      return
    }
    if (text === "deploy my project") {
      handleDeploy()
      return
    }
    if (text.startsWith("show logs of ")) {
      const name = text.replace("show logs of ", "").trim()
      const match = projects.find((p) => normalize(p.name) === name) || projects.find((p) => p.id === name)
      if (match) router.push(`/sections/deployment?project=${match.id}`)
      return
    }
    if (text.startsWith("restart ")) {
      const name = text.replace("restart ", "").trim()
      const match = projects.find((p) => normalize(p.name) === name) || projects.find((p) => p.id === name)
      if (match) handleRestart(match.id)
      return
    }
  }

  const startVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return alert("SpeechRecognition not supported in this browser.")
    const recognition = new SpeechRecognition()
    recognition.lang = "en-US"
    recognition.continuous = false
    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      handleVoiceCommand(transcript)
    }
    recognition.start()
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Deployment</h2>
            <p className="text-sm text-white/60">Deploy and manage projects from one place.</p>
          </div>
          <button
            onClick={startVoice}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
              listening
                ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-200"
                : "border-white/10 bg-white/5 text-white/80"
            }`}
          >
            <Mic className="h-4 w-4" />
            {listening ? "Listening..." : "Voice Command"}
          </button>
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Project name"
            className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-sm text-white outline-none placeholder:text-white/40"
          />
          <input
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="GitHub repo URL"
            className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-sm text-white outline-none placeholder:text-white/40"
          />
          <button
            onClick={() => handleDeploy()}
            disabled={!repoUrl.trim()}
            className="rounded-lg bg-[#00ff9c] px-5 py-2 text-sm font-semibold text-black disabled:opacity-60"
          >
            Deploy
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/60">
          <button
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80"
          >
            {showAdvanced ? "Hide" : "Show"} advanced
          </button>
          <span>Python: {pythonBin}</span>
          <span>Auto-fix legacy deps: {autoFixPython ? "on" : "off"}</span>
        </div>
        {showAdvanced && (
          <div className="mt-3 grid gap-3 rounded-xl border border-white/10 bg-black/40 p-4 text-xs text-white/70 md:grid-cols-[1fr_1fr]">
            <label className="flex flex-col gap-2">
              <span className="text-white/70">Python runtime</span>
              <select
                value={pythonBin}
                onChange={(e) => setPythonBin(e.target.value)}
                className="rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-xs text-white"
              >
                <option value="python3">python3</option>
                <option value="python3.11">python3.11</option>
                <option value="python3.10">python3.10</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={autoFixPython}
                onChange={(e) => setAutoFixPython(e.target.checked)}
              />
              <span>Auto-fix old Python requirements (scipy/flask/etc)</span>
            </label>
          </div>
        )}
        {hint && <p className="mt-3 text-xs text-white/50">{hint}</p>}
        {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
        {inFlight.length > 0 && (
          <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-4 text-xs text-white/70">
            <p className="text-sm font-semibold text-white/80">Active deployments</p>
            <div className="mt-2 space-y-2">
              {inFlight.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-black/60 px-3 py-2">
                  <span className="truncate">{item.repoUrl}</span>
                  <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-1 text-[10px] text-amber-200">
                    building
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Deployments</h3>
          <button
            onClick={loadProjects}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {loading && (
            <div className="col-span-full flex items-center gap-2 text-sm text-white/60">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading deployments...
            </div>
          )}
          {projects.map((project) => {
            const statusClass = statusClasses[project.status] || statusClasses.stopped
            const localUrl = project.port ? `http://localhost:${project.port}` : "Not running"
            const publicUrl = project.public_url || null
            const openUrl = publicUrl || (project.port ? localUrl : null)
            const openDisabled = !openUrl
            return (
              <div key={project.id} className="rounded-xl border border-white/10 bg-black/40 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-white">{project.name}</h4>
                    <p className="text-xs text-white/50">{project.repo_url}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs ${statusClass}`}>
                    {project.status}
                  </span>
                </div>
                <div className="mt-3 text-xs text-white/60">Local URL: {localUrl}</div>
                {publicUrl && (
                  <div className="mt-2 text-xs text-emerald-300">Public URL: {publicUrl}</div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={openUrl || undefined}
                    target={openUrl ? "_blank" : undefined}
                    rel={openUrl ? "noreferrer" : undefined}
                    className={`rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80 ${
                      openDisabled ? "pointer-events-none cursor-not-allowed opacity-60" : ""
                    }`}
                  >
                    Open
                  </a>
                  <button
                    onClick={() => handleExposeProject(project.id)}
                    className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200"
                  >
                    Expose
                  </button>
                  <button
                    onClick={() => router.push(`/sections/deployment?project=${project.id}`)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80"
                  >
                    Logs
                  </button>
                  <button
                    onClick={() => handleRestart(project.id)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80"
                  >
                    Restart
                  </button>
                  <button
                    onClick={() => handleStop(project.id)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80"
                  >
                    Stop
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )
          })}
          {!loading && projects.length === 0 && (
            <div className="text-sm text-white/60">No deployments yet.</div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Cloud Services</h3>
          <button
            onClick={loadCloudServices}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70"
          >
            Refresh
          </button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {cloudLoading && (
            <div className="col-span-full flex items-center gap-2 text-sm text-white/60">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading cloud services...
            </div>
          )}
          {cloudServices.map((service) => {
            const url = service.publicUrl || (service.port ? `http://localhost:${service.port}` : "Not running")
            return (
              <div key={service.id} className="rounded-xl border border-white/10 bg-black/40 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-white">{service.name}</h4>
                    <p className="text-xs text-white/50">{service.type}</p>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                    {service.status}
                  </span>
                </div>
                <div className="mt-3 text-xs text-white/60">URL: {url}</div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={service.port ? `http://localhost:${service.port}` : undefined}
                    target={service.port ? "_blank" : undefined}
                    rel={service.port ? "noreferrer" : undefined}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/80"
                  >
                    Open Local
                  </a>
                  <button
                    onClick={() => handleExpose(service.id)}
                    className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200"
                  >
                    Expose
                  </button>
                </div>
                {service.publicUrl && (
                  <div className="mt-3 text-xs text-emerald-300">
                    Public URL: {service.publicUrl}
                  </div>
                )}
              </div>
            )
          })}
          {!cloudLoading && cloudServices.length === 0 && (
            <div className="text-sm text-white/60">No cloud services running.</div>
          )}
        </div>
      </div>
    </section>
  )
}
