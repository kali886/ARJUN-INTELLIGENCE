"use client"

import { useEffect, useState } from "react"
import {
  Bot,
  Mic,
  Shield,
  Activity,
  Sparkles,
  Terminal,
  Settings,
  Cpu,
  BatteryCharging,
  Wifi,
  Folder,
  Rocket,
  GitBranch,
  ShieldAlert,
  Bell,
  Search,
} from "lucide-react"

export default function Home() {
  const [running, setRunning] = useState(false)
  const [task, setTask] = useState('Waiting for command. Say "Arjun deploy this project" to begin.')
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState<{ name: string; path: string }[]>([])
  const [cpu, setCpu] = useState(42)
  const [ram, setRam] = useState(68)
  const [battery, setBattery] = useState(82)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/arjun/status", { cache: "no-store" })
        const data = (await res.json()) as { running: boolean }
        setRunning(Boolean(data.running))
      } catch {
        // ignore
      }
    }
    load()
  }, [])

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await fetch("/api/projects/scan", { cache: "no-store" })
        const data = (await res.json()) as { projects: string[] }
        const mapped =
          data.projects?.map((p) => ({
            path: p,
            name: p.split("/").filter(Boolean).slice(-1)[0] || p,
          })) || []
        setProjects(mapped)
      } catch {
        // ignore
      }
    }
    loadProjects()
  }, [])

  useEffect(() => {
    const tick = () => {
      setCpu((prev) => Math.max(18, Math.min(92, Math.round(prev + (Math.random() * 14 - 7)))))
      setRam((prev) => Math.max(30, Math.min(95, Math.round(prev + (Math.random() * 10 - 5)))))
      setBattery((prev) => Math.max(30, Math.min(100, Math.round(prev + (Math.random() * 4 - 2)))))
    }
    const id = setInterval(tick, 3000)
    return () => clearInterval(id)
  }, [])

  const handleStart = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/arjun/start", { method: "POST" })
      const data = (await res.json()) as { message?: string }
      setRunning(true)
      setTask(data.message || "ARJUN is running.")
    } catch {
      setTask("Failed to start ARJUN. Check server logs.")
    } finally {
      setLoading(false)
    }
  }

  const handleStop = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/arjun/stop", { method: "POST" })
      const data = (await res.json()) as { message?: string }
      setRunning(false)
      setTask(data.message || "ARJUN stopped.")
    } catch {
      setTask("Failed to stop ARJUN. Check server logs.")
    } finally {
      setLoading(false)
    }
  }
  const navItems = [
    "Dashboard",
    "Voice Control",
    "Commands",
    "Projects",
    "Deployment",
    "System Monitor",
    "Activity Logs",
    "Security",
    "Settings",
  ]

  const commandHistory = [
    { time: "21:10", cmd: "open chrome", status: "success" },
    { time: "21:11", cmd: "search youtube", status: "success" },
    { time: "21:12", cmd: "play music", status: "success" },
    { time: "21:15", cmd: "deploy this project", status: "pending" },
  ]

  return (
    <div className="min-h-screen bg-[#0b0f14] text-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,255,156,0.12),_transparent_45%)]" />
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00ff9c]/10 text-[#00ff9c]">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[#00ff9c]/70">ARJUN</p>
              <h1 className="text-2xl font-semibold">AI Command Center</h1>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <Mic className="h-4 w-4 text-[#00ff9c]" />
            <span>Listening</span>
            <span className="h-2 w-2 rounded-full bg-[#00ff9c]" />
          </div>
        </header>
      </div>

      <main className="mx-auto grid w-full max-w-7xl gap-6 px-6 pb-16 lg:grid-cols-[240px_1fr_320px]">
        <aside className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="mb-4 flex items-center gap-2 text-sm text-white/70">
            <Search className="h-4 w-4" />
            <input
              placeholder="Search commands"
              className="w-full bg-transparent text-sm outline-none placeholder:text-white/40"
            />
          </div>
          <nav className="space-y-2 text-sm">
            {navItems.map((item) => (
              <a
                key={item}
                href={`/sections/${item.toLowerCase().replace(/\s+/g, "-")}`}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-black/40 px-3 py-2 text-white/80 hover:bg-white/5"
              >
                <span>{item}</span>
                <span className="h-2 w-2 rounded-full bg-white/20" />
              </a>
            ))}
          </nav>
        </aside>

        <section className="flex flex-col gap-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Voice Control</h2>
                <span className="rounded-full bg-[#00ff9c]/10 px-3 py-1 text-xs text-[#00ff9c]">
                  {running ? "Running" : "Stopped"}
                </span>
              </div>
              <div className="mt-4 grid gap-3 text-sm text-zinc-300">
                <div className="flex items-center justify-between">
                  <span>Microphone</span>
                  <span className="text-[#00ff9c]">MacBook Air Mic</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Wake word</span>
                  <span>arjun</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Speech recognition</span>
                  <span>faster-whisper (base)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Text-to-speech</span>
                  <span>Piper + System fallback</span>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={handleStart}
                  disabled={loading}
                  className="rounded-lg bg-[#00ff9c] px-4 py-2 text-sm font-semibold text-black disabled:opacity-60"
                >
                  Start Listening
                </button>
                <button
                  onClick={handleStop}
                  disabled={loading}
                  className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Stop Listening
                </button>
                <button className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm">
                  Mute Voice
                </button>
                <button className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm">
                  Test Voice
                </button>
              </div>
                <div className="mt-5 flex items-center gap-2">
                  <span className="text-xs text-white/50">Waveform</span>
                <div className={`waveform ${running ? "is-active" : "is-idle"}`}>
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="wave-bar"
                      style={{ animationDelay: `${idx * 0.1}s` }}
                    />
                  ))}
                </div>
                </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center gap-3 text-[#00ff9c]">
                <Activity className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Command Center</h2>
              </div>
              <div className="mt-4 space-y-2 text-sm text-zinc-300">
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Last command</span>
                  <span className="text-white">deploy this project</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Current task</span>
                  <span className="text-white">{task}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Status</span>
                  <span className="text-[#00ff9c]">Awaiting confirmation</span>
                </div>
              </div>
              <div className="mt-5 rounded-xl border border-white/10 bg-black/40 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Command History</p>
                <div className="mt-3 space-y-2 text-sm">
                  {commandHistory.map((row) => (
                    <div key={row.time} className="flex items-center justify-between text-white/80">
                      <span>{row.time}</span>
                      <span>{row.cmd}</span>
                      <span className={row.status === "success" ? "text-[#00ff9c]" : "text-yellow-300"}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center gap-3 text-[#00ff9c]">
                <Cpu className="h-5 w-5" />
                <h2 className="text-lg font-semibold">System Monitor</h2>
              </div>
              <div className="mt-4 space-y-3 text-sm text-zinc-300">
                <div className="flex items-center justify-between">
                  <span>CPU usage</span>
                  <span>{cpu}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10">
                  <div className="h-2 rounded-full bg-[#00ff9c]" style={{ width: `${cpu}%` }} />
                </div>
                <div className="flex items-center justify-between">
                  <span>RAM usage</span>
                  <span>{ram}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10">
                  <div className="h-2 rounded-full bg-[#00ff9c]" style={{ width: `${ram}%` }} />
                </div>
                <div className="flex items-center justify-between">
                  <span>Battery</span>
                  <span className="flex items-center gap-1">
                    <BatteryCharging className="h-4 w-4 text-[#00ff9c]" /> {battery}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Network</span>
                  <span className="flex items-center gap-1">
                    <Wifi className="h-4 w-4 text-[#00ff9c]" /> Online
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-2">
              <div className="flex items-center gap-3 text-[#00ff9c]">
                <Folder className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Project Scanner</h2>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {projects.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-white/60">
                    No projects detected in ~/Projects or ~/Arjun_app.
                  </div>
                ) : (
                  projects.map((proj) => (
                    <div key={proj.path} className="rounded-xl border border-white/10 bg-black/40 p-4">
                      <h3 className="text-sm font-semibold text-white">{proj.name}</h3>
                      <p className="mt-1 text-xs text-white/50">{proj.path}</p>
                      <div className="mt-4 flex gap-2">
                        <button className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-xs">Open</button>
                        <button className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-xs">Run</button>
                        <button className="flex-1 rounded-lg bg-[#00ff9c] px-3 py-2 text-xs text-black">
                          Deploy
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center gap-3 text-[#00ff9c]">
                <Rocket className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Deployment Center</h2>
              </div>
              <div className="mt-4 space-y-2 text-sm text-zinc-300">
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Project</span>
                  <span className="text-white">arjun-dashboard</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Repository</span>
                  <span className="text-white/70">github.com/user/arjun-dashboard</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Status</span>
                  <span className="text-[#00ff9c]">Ready</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
                  <span>Live URL</span>
                  <span className="text-white/70">https://arjun-dashboard.vercel.app</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="rounded-lg bg-[#00ff9c] px-4 py-2 text-sm font-semibold text-black">
                  Deploy Project
                </button>
                <button className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm">
                  View Logs
                </button>
                <button className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm">
                  Open Repository
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center gap-3 text-[#00ff9c]">
                <Terminal className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Terminal</h2>
              </div>
              <div className="mt-4 rounded-xl border border-white/10 bg-black/70 p-4 font-mono text-xs text-[#00ff9c]">
                <p>arjun@system:~$ git status</p>
                <p className="text-white/60">On branch main</p>
                <p className="text-white/60">nothing to commit, working tree clean</p>
                <p className="mt-3">arjun@system:~$ vercel --prod</p>
                <p className="text-white/60">Deploying…</p>
              </div>
              <div className="mt-4 text-xs text-white/50">
                Allowed: git, npm, vercel, python
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-3 text-[#00ff9c]">
              <Settings className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Settings</h2>
            </div>
            <div className="mt-4 grid gap-4 text-sm text-zinc-300 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                Voice engine: Piper
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                Wake word: arjun
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                Theme: Dark
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 px-3 py-2">
                Auto start: Enabled
              </div>
            </div>
          </div>
        </section>

        <aside className="flex flex-col gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-3 text-[#00ff9c]">
              <Bell className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Activity Monitor</h2>
            </div>
            <div className="mt-4 space-y-2 text-sm text-zinc-300">
              <div>21:10 opened chrome</div>
              <div>21:11 searched youtube</div>
              <div>21:12 played music</div>
              <div>21:15 deployed project</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-3 text-[#00ff9c]">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Security</h2>
            </div>
            <div className="mt-4 space-y-2 text-sm text-zinc-300">
              <div>Secret scan: clean</div>
              <div>Command safety: enforced</div>
              <div>Permission mode: restricted</div>
            </div>
            <div className="mt-4 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-200">
              No private keys detected. Monitoring active.
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-3 text-[#00ff9c]">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Alerts</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm text-zinc-300">
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                Deployment success popup ready.
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                Error alerts enabled for failed commands.
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                Live command suggestions enabled.
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}
