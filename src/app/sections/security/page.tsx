export default function SecurityPage() {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-2xl font-semibold">Security</h2>
      <div className="mt-6 space-y-2 text-sm text-zinc-300">
        <div>Secret scan: clean</div>
        <div>Command safety: enforced</div>
        <div>Permission mode: restricted</div>
      </div>
      <div className="mt-4 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-200">
        No private keys detected. Monitoring active.
      </div>
    </section>
  )
}
