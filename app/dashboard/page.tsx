"use client"

import { DashboardView } from "@/components/views/dashboard-view"
import type { StudySet } from "@/lib/types"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const router = useRouter()

  const handleCreateNew = () => {
    router.push("/creator")
  }

  const handleStartSet = (set: StudySet) => {
    router.push(`/study/${set.id}`)
  }

  const handleViewHistory = (set: StudySet) => {
    router.push(`/history/${set.id}`)
  }

  return <DashboardView onCreateNew={handleCreateNew} onStartSet={handleStartSet} onViewHistory={handleViewHistory} />
}

