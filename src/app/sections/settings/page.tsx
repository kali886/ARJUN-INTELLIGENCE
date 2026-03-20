export default function SettingsPage() {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-2xl font-semibold">Settings</h2>
      <div className="mt-6 grid gap-4 text-sm text-zinc-300 md:grid-cols-2">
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
    </section>
  )
}
