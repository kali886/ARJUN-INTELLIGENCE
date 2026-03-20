"use client"

import { DashboardShell } from "@/components/ui/dashboard-shell"
import { DeploymentView } from "@/components/ui/deployment-view"

export default function DeploymentPage() {
  return (
    <DashboardShell>
      <DeploymentView />
    </DashboardShell>
  )
}
