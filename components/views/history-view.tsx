"use client"

import { getStudySet, getStudySetHistory } from "@/lib/api"
import type { SentenceHistory, StudySet } from "@/lib/types"
import { ArrowLeft, Calendar, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface HistoryViewProps {
  studySetId: string
}

export function HistoryView({ studySetId }: HistoryViewProps) {
  const router = useRouter()
  const [studySet, setStudySet] = useState<StudySet | null>(null)
  const [history, setHistory] = useState<SentenceHistory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getStudySet(studySetId),
      getStudySetHistory(studySetId)
    ])
      .then(([set, hist]) => {
        setStudySet(set)
        setHistory(hist)
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false))
  }, [studySetId])

  const formatDate = (dateStr: string) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    }).format(new Date(dateStr))
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-zen-accent" />
      </div>
    )
  }

  if (!studySet) return <div>Study set not found</div>

  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <button
        onClick={() => router.push("/dashboard")}
        className="flex items-center gap-2 text-zen-sub hover:text-zen-main transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        back to dashboard
      </button>

      <div className="mb-12">
        <h1 className="text-2xl text-zen-main mb-2">{studySet.title} - History</h1>
        <p className="text-zen-sub">Review your past attempts for each sentence.</p>
      </div>

      <div className="space-y-12">
        {history.map((item) => (
          <div key={item.sentence_id} className="space-y-4">
            <div className="border-l-2 border-zen-accent pl-4">
              <p className="text-lg text-zen-main mb-1">{item.korean}</p>
              <p className="text-zen-sub">{item.english}</p>
            </div>

            <div className="pl-4 space-y-3">
              {item.attempts.length === 0 ? (
                <p className="text-sm text-zen-sub italic">No attempts yet.</p>
              ) : (
                item.attempts.map((attempt, idx) => (
                  <div key={idx} className="bg-card p-3 rounded text-sm">
                    <div className="flex justify-between items-start gap-4 mb-1">
                      <span className={`break-words whitespace-pre-wrap min-w-0 flex-1 ${attempt.is_correct ? "text-zen-main" : "text-zen-error"}`}>
                        {attempt.user_input}
                      </span>
                      <span className="text-xs text-zen-sub flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <Calendar className="w-3 h-3" />
                        {formatDate(attempt.created_at)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}

        {history.length === 0 && (
          <div className="text-center py-12 text-zen-sub">
            No history available.
          </div>
        )}
      </div>
    </div>
  )
}
