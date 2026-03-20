export default function SystemMonitorPage() {
  const cpu = 42
  const ram = 68
  const battery = 82

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-2xl font-semibold">System Monitor</h2>
      <div className="mt-6 space-y-3 text-sm text-zinc-300">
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
          <span>{battery}%</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Network</span>
          <span className="text-[#00ff9c]">Online</span>
        </div>
      </div>
    </section>
  )
}
