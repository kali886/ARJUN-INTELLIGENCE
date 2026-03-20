"use client"

import { DeploymentView } from "@/components/ui/deployment-view"
import { DeploymentDetails } from "@/components/ui/deployment-details"
import { Suspense } from "react"
import { useSearchParams } from "next/navigation"

function DeploymentContent() {
  const params = useSearchParams()
  const projectId = params?.get("project")
  return (
    <section className="flex flex-col gap-6">
      <DeploymentView />
      <DeploymentDetails projectId={projectId} />
    </section>
  )
}

export default function DeploymentPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
          Loading deployment view...
        </div>
      }
    >
      <DeploymentContent />
    </Suspense>
  )
}
