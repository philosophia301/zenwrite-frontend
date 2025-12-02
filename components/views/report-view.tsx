"use client"

import type { StudySession } from "@/lib/types"
import { ChevronLeft, ChevronRight, Home, RotateCcw } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

interface ReportViewProps {
  session: StudySession
  onRestart: () => void
  onDashboard: () => void
}

const severityMeta = {
  high: {
    label: "집중 케어",
    className: "border-zen-error/40 bg-zen-error/10 text-zen-error",
  },
  medium: {
    label: "지속 개선",
    className: "border-zen-accent/40 bg-zen-accent/10 text-zen-accent",
  },
  low: {
    label: "가벼운 주의",
    className: "border-zen-sub/40 bg-zen-sub/10 text-zen-sub",
  },
} as const

export function ReportView({ session, onRestart, onDashboard }: ReportViewProps) {
  const [currentWeaknessIndex, setCurrentWeaknessIndex] = useState(0)

  const nextWeakness = useCallback(() => {
    if (currentWeaknessIndex < session.weaknesses.length - 1) {
      setCurrentWeaknessIndex((prev) => prev + 1)
    }
  }, [currentWeaknessIndex, session.weaknesses.length])

  const prevWeakness = useCallback(() => {
    if (currentWeaknessIndex > 0) {
      setCurrentWeaknessIndex((prev) => prev - 1)
    }
  }, [currentWeaknessIndex])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        prevWeakness()
      } else if (e.key === "ArrowRight") {
        nextWeakness()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [nextWeakness, prevWeakness])

  const currentWeakness = session.weaknesses[currentWeaknessIndex]
  const severity = currentWeakness ? severityMeta[currentWeakness.severity] ?? severityMeta.medium : severityMeta.medium

  return (
    <div className="w-full max-w-2xl pb-12">
      {/* Weakness Analysis */}
      {session.weaknesses.length > 0 && currentWeakness && (
        <div className="relative px-12">
          {/* Previous Button - Absolute Left */}
          {session.weaknesses.length > 1 && (
            <button
              onClick={prevWeakness}
              disabled={currentWeaknessIndex === 0}
              className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-zen-sub/10 disabled:opacity-0 transition-all text-zen-main z-10"
              aria-label="Previous weakness"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div className="bg-card p-6 rounded-2xl mb-8 border border-border/40 relative">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg text-zen-main font-semibold">AI Weakness Analysis</h2>
              <div className="flex items-center gap-1 text-sm text-zen-sub">
                <span>{currentWeaknessIndex + 1}</span>
                <span className="text-zen-sub/50">/</span>
                <span>{session.weaknesses.length}</span>
              </div>
            </div>

            <div className="relative overflow-hidden">
              <article className="rounded-2xl border border-border/40 bg-background/40 p-4 transition-all duration-300">
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-xs uppercase tracking-wide text-zen-sub">pattern {currentWeaknessIndex + 1}</p>
                    <h3 className="text-xl text-zen-main font-semibold break-words">{currentWeakness.title}</h3>
                  </div>
                  <span className={`text-xs font-medium px-3 py-1 rounded-full border ${severity.className} self-start md:self-auto shrink-0`}>
                    {severity.label}
                  </span>
                </div>

                <p className="text-sm text-zen-main/80 mt-3">{currentWeakness.issue_summary}</p>

                <div className="mt-4 grid gap-3">
                  <div className="bg-zen-accent/10 border border-zen-accent/30 rounded-lg p-4 space-y-1.5">
                    <p className="text-xs uppercase tracking-wide text-zen-accent">패턴 진단</p>
                    <p className="text-sm text-zen-main leading-relaxed">{currentWeakness.korean_reason}</p>
                    <p className="text-xs text-zen-sub/80">
                      한국어식 사고가 왜곡한 지점을 요약해 보여 줍니다.
                    </p>
                  </div>

                  <div className="bg-zen-accent/10 border border-zen-accent/30 rounded-lg p-4 space-y-1.5">
                    <p className="text-xs uppercase tracking-wide text-zen-accent">실전 적용</p>
                    <p className="text-sm text-zen-main leading-relaxed">{currentWeakness.fix_tip}</p>
                  </div>

                  {currentWeakness.student_examples.length > 0 && (
                    <div className="border border-border/60 rounded-lg p-3">
                      <p className="text-xs uppercase tracking-wide text-zen-sub">관련 문장 예시</p>
                      <div className="mt-2 space-y-3">
                        {currentWeakness.student_examples.map((example, idx) => (
                          <div key={`${example.student_input}-${idx}`} className="bg-card/60 rounded-lg p-3 text-sm space-y-1">
                            <p className="text-zen-sub">{example.korean}</p>
                            <p className="text-zen-error font-medium">✖ {example.student_input}</p>
                            <p className="text-zen-success font-medium">✔ {example.correction}</p>
                            <p className="text-xs font-semibold text-zen-sub uppercase tracking-wide">예시 해설</p>
                            <p className="text-xs text-zen-sub/80 leading-relaxed">{example.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            </div>

            {/* Indicator Dots */}
            {session.weaknesses.length > 1 && (
              <div className="flex justify-center gap-1.5 mt-4">
                {session.weaknesses.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      idx === currentWeaknessIndex ? "bg-zen-accent w-4" : "bg-zen-sub/30"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Next Button - Absolute Right */}
          {session.weaknesses.length > 1 && (
            <button
              onClick={nextWeakness}
              disabled={currentWeaknessIndex === session.weaknesses.length - 1}
              className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-zen-sub/10 disabled:opacity-0 transition-all text-zen-main z-10"
              aria-label="Next weakness"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>
      )}

      <div className="flex items-center justify-center gap-4 mt-10">
        <button
          onClick={onRestart}
          className="flex items-center gap-2 px-6 py-3 bg-zen-accent text-zen-bg rounded hover:opacity-90 transition-opacity"
        >
          <RotateCcw className="w-4 h-4" />
          restart
        </button>
        <button
          onClick={onDashboard}
          className="flex items-center gap-2 px-6 py-3 bg-card text-zen-main rounded hover:bg-secondary transition-colors"
        >
          <Home className="w-4 h-4" />
          dashboard
        </button>
      </div>
    </div>
  )
}
