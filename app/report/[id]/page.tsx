"use client"

import { ReportView } from "@/components/views/report-view"
import { getStudySession } from "@/lib/api"
import type { StudySession } from "@/lib/types"
import { Loader2 } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function ReportPage() {
  const router = useRouter()
  const params = useParams()
  const [session, setSession] = useState<StudySession | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
      const id = params?.id as string
      if(id) {
          getStudySession(id)
            .then(setSession)
            .catch(err => console.error("Failed to fetch session:", err))
            .finally(() => setIsLoading(false))
      }
  }, [params?.id])


  const handleRestart = () => {
    if (session?.setId) {
        router.push(`/study/${session.setId}`)
    } else {
        router.push("/dashboard")
    }
  }

  const handleDashboard = () => {
    router.push("/dashboard")
  }

  if (isLoading) {
      return (
        <div className="flex justify-center items-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-zen-accent" />
        </div>
      )
  }
  
  // Since we don't have the session API yet, we'll show a placeholder or error
  // In a real implementation, we would fetch the session from the backend.
  if (!session) {
      return (
          <div className="flex flex-col items-center justify-center min-h-screen text-zen-sub">
              <p>Session not found or API not implemented.</p>
              <button onClick={handleDashboard} className="mt-4 text-zen-accent hover:underline">
                  Go to Dashboard
              </button>
          </div>
      )
  }

  return <ReportView session={session} onRestart={handleRestart} onDashboard={handleDashboard} />
}

