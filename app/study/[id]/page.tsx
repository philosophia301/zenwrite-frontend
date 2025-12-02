"use client"

import { StudyView } from "@/components/views/study-view"
import { getStudySet } from "@/lib/api"
import type { StudySet, StudySession } from "@/lib/types"
import { Loader2 } from "lucide-react"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"

export default function StudyPage() {
  const router = useRouter()
  const params = useParams()
  const [studySet, setStudySet] = useState<StudySet | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const id = params?.id as string
    if (id) {
      getStudySet(id)
        .then(setStudySet)
        .catch((err) => console.error(err))
        .finally(() => setIsLoading(false))
    }
  }, [params?.id])

  const handleFinish = (session: StudySession) => {
    router.push(`/report/${session.id}`)
  }

  const handleExit = () => {
    router.push("/dashboard")
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-zen-accent" />
      </div>
    )
  }

  if (!studySet) return null

  return <StudyView studySet={studySet} onFinish={handleFinish} onExit={handleExit} />
}

