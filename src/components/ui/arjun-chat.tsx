"use client"

import { useState } from "react"
import { Send } from "lucide-react"

type ChatMessage = {
  id: string
  role: "user" | "arjun"
  text: string
  link?: string
  linkLabel?: string
}

export function ArjunChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "m1", role: "arjun", text: "Chat ready. Type a command or question." },
  ])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)

  const appendArjunMessage = (text: string, link?: string, linkLabel?: string) => {
    const arjunMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: "arjun",
      text,
      link,
      linkLabel,
    }
    setMessages((prev) => [...prev, arjunMsg])
  }

  const fetchLatestProject = async () => {
    const res = await fetch("/projects", { cache: "no-store" })
    const payload = (await res.json()) as { projects?: { id: string; name: string }[] }
    return payload.projects?.[0]
  }

  const handleDeploymentCommand = async (command: string) => {
    const normalized = command.trim().toLowerCase()

    if (normalized === "deploy" || normalized === "deploy my project") {
      appendArjunMessage(
        "Add a GitHub repo URL to deploy. Opening deployment panel.",
        "/sections/deployment",
        "Open Deployment"
      )
      return true
    }

    if (normalized.startsWith("deploy repo ") || normalized.startsWith("deploy ")) {
      const url = normalized.replace("deploy repo ", "").replace("deploy ", "").trim()
      if (!url.startsWith("http")) {
        appendArjunMessage("Please provide a valid GitHub URL.")
        return true
      }
      const response = await fetch("/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: url }),
      })
      const payload = (await response.json()) as { projectId?: string; result?: { projectId?: string } }
      const projectId = payload.projectId || payload.result?.projectId
      appendArjunMessage(
        "Deployment started. Opening deployment panel.",
        projectId ? `/sections/deployment?project=${projectId}` : "/sections/deployment",
        "View Deployment"
      )
      return true
    }

    if (normalized === "restart" || normalized === "stop" || normalized === "logs") {
      const latest = await fetchLatestProject()
      if (!latest) {
        appendArjunMessage("No deployments found.")
        return true
      }
      if (normalized === "restart") {
        await fetch(`/restart/${latest.id}`, { method: "POST" })
        appendArjunMessage(
          `Restarted ${latest.name}.`,
          `/sections/deployment?project=${latest.id}`,
          "View Deployment"
        )
        return true
      }
      if (normalized === "stop") {
        await fetch(`/stop/${latest.id}`, { method: "POST" })
        appendArjunMessage(
          `Stopped ${latest.name}.`,
          `/sections/deployment?project=${latest.id}`,
          "View Deployment"
        )
        return true
      }
      appendArjunMessage(
        `Showing logs for ${latest.name}.`,
        `/sections/deployment?project=${latest.id}`,
        "Open Logs"
      )
      return true
    }

    return false
  }

  const handleSend = async () => {
    const trimmed = input.trim()
    if (!trimmed || sending) return
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setSending(true)
    try {
      const handled = await handleDeploymentCommand(trimmed)
      if (handled) return
      const response = await fetch("/api/arjun/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      })
      const payload = (await response.json()) as { ok?: boolean; response?: string; error?: string }
      appendArjunMessage(
        payload.ok && payload.response
          ? payload.response
          : payload.error || "ARJUN did not return a response."
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error"
      appendArjunMessage(`Failed to reach ARJUN: ${message}`)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#00ff9c]/70">ARJUN CHAT</p>
          <h2 className="text-lg font-semibold">Text Interaction</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-white/70">
          Local
        </span>
      </div>

      <div className="mb-4 h-56 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-4 text-sm">
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[85%] rounded-lg px-3 py-2 ${
                msg.role === "user"
                  ? "ml-auto bg-[#00ff9c]/15 text-[#00ff9c]"
                  : "bg-white/10 text-white/80"
              }`}
            >
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                {msg.role === "user" ? "You" : "Arjun"}
              </p>
              <p>{msg.text}</p>
              {msg.link && (
                <a
                  href={msg.link}
                  className="mt-2 inline-flex text-xs font-semibold text-[#00ff9c] hover:underline"
                >
                  {msg.linkLabel || "Open"}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-3 py-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleSend()
          }}
          placeholder="Type a command or question..."
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={sending}
          className="flex items-center gap-2 rounded-full bg-[#00ff9c] px-3 py-2 text-xs font-semibold text-[#0b0f14] transition hover:bg-[#00ff9c]/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Send className="h-4 w-4" />
          {sending ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  )
}
