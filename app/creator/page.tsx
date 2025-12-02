"use client"

import { CreatorView } from "@/components/views/creator-view"
import { useRouter } from "next/navigation"
import type { StudySet } from "@/lib/types"

export default function CreatorPage() {
  const router = useRouter()

  const handleSave = (newSet: StudySet) => {
    router.push(`/study/${newSet.id}`)
  }

  const handleCancel = () => {
    router.push("/dashboard")
  }

  return <CreatorView onSave={handleSave} onCancel={handleCancel} />
}

