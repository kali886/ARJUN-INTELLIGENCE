import Link from "next/link"
import Image from "next/image"
import { Mic, Search } from "lucide-react"
import { SplineSceneBasic } from "@/components/ui/demo"
import { ArjunChat } from "@/components/ui/arjun-chat"

export default function Home() {
  const navItems = [
    { label: "Dashboard", href: "/" },
    { label: "Commands", href: "/sections/commands" },
    { label: "Projects", href: "/sections/projects" },
    { label: "Deployment", href: "/sections/deployment" },
    { label: "System Monitor", href: "/sections/system-monitor" },
    { label: "Activity Logs", href: "/sections/activity-logs" },
    { label: "Security", href: "/sections/security" },
    { label: "Settings", href: "/sections/settings" },
  ]

  return (
    <div className="min-h-screen bg-[#0b0f14] text-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,255,156,0.12),_transparent_45%)]" />
        <header className="relative z-10 mx-auto flex w-full max-w-none items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00ff9c]/10 text-[#00ff9c]">
              <Image src="/arjun-intelligence-logo.svg" alt="Arjun Intelligence" width={28} height={28} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[#00ff9c]/70">ARJUN INTELLIGENCE</p>
              <h1 className="text-2xl font-semibold">Control Center</h1>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <Mic className="h-4 w-4 text-[#00ff9c]" />
            <span>Listening</span>
            <span className="h-2 w-2 rounded-full bg-[#00ff9c]" />
          </div>
        </header>
      </div>

      <main className="mx-auto grid w-full max-w-none gap-6 px-6 pb-16 lg:grid-cols-[240px_1fr]">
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
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-black/40 px-3 py-2 text-white/80 hover:bg-white/5"
              >
                <span>{item.label}</span>
                <span className="h-2 w-2 rounded-full bg-white/20" />
              </Link>
            ))}
          </nav>
        </aside>

        <section className="flex flex-col gap-8">
          <SplineSceneBasic />
          <ArjunChat />
        </section>
      </main>
    </div>
  )
}
