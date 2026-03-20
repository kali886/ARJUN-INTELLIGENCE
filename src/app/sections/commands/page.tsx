export default function CommandsPage() {
  const commandHistory = [
    { time: "21:10", cmd: "open chrome", status: "success" },
    { time: "21:11", cmd: "search youtube", status: "success" },
    { time: "21:12", cmd: "play music", status: "success" },
    { time: "21:15", cmd: "deploy this project", status: "pending" },
  ]

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-2xl font-semibold">Commands</h2>
      <div className="mt-6 space-y-3 text-sm text-zinc-300">
        <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
          <span>Last command</span>
          <span className="text-white">deploy this project</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
          <span>Current task</span>
          <span className="text-white">Awaiting confirmation</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-black/40 px-3 py-2">
          <span>Status</span>
          <span className="text-[#00ff9c]">Ready</span>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-black/40 p-4">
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
    </section>
  )
}
