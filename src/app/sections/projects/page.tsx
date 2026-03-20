"use client"

import { useEffect, useState } from "react"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<{ name: string; path: string }[]>([])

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

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-2xl font-semibold">Projects</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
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
    </section>
  )
}
