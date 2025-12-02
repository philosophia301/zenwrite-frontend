"use client"

import type React from "react"

import { checkAnswerStream, createStudySession, getStudySetHistory, getStudySetSentences } from "@/lib/api"
import { computeDiff } from "@/lib/diff-utils"
import type { Sentence, SentenceHistory, StudySession, StudySet } from "@/lib/types"
import { ExternalLink, History, Keyboard, Loader2, X } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

interface StudyViewProps {
  studySet: StudySet
  onFinish: (session: StudySession) => void
  onExit: () => void
}

type StudyState = "typing" | "feedback"

export function StudyView({ studySet, onFinish, onExit }: StudyViewProps) {
  const [sentences, setSentences] = useState<Sentence[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userInput, setUserInput] = useState("")
  const [state, setState] = useState<StudyState>("typing")
  const [showHistory, setShowHistory] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [attempts, setAttempts] = useState<string[]>([])
  const [missedSentences, setMissedSentences] = useState<Sentence[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Feedback states
  const [aiFeedback, setAiFeedback] = useState<string | null>(null)
  const [bestPractice, setBestPractice] = useState<string | null>(null)
  const [improvementPoints, setImprovementPoints] = useState<string | null>(null)
  
  const [isCheckingAnswer, setIsCheckingAnswer] = useState(false)
  const [historyData, setHistoryData] = useState<SentenceHistory[] | null>(null)
  const [isHistoryLoading, setIsHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const isFinishingRef = useRef(false)
  const missedSentencesRef = useRef<Sentence[]>([])
  const hasStreamedImprovementRef = useRef(false)
  const currentSentence = sentences[currentIndex]
  const attemptDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
      }),
    []
  )
  const formatAttemptTimestamp = useCallback(
    (value: string) => attemptDateFormatter.format(new Date(value)),
    [attemptDateFormatter]
  )
  const currentSentenceHistory =
    currentSentence?.id && historyData
      ? historyData.find((entry) => entry.sentence_id === Number(currentSentence.id))
      : undefined

  useEffect(() => {
    getStudySetSentences(studySet.id.toString())
      .then(setSentences)
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false))
  }, [studySet.id])

  useEffect(() => {
    setHistoryData(null)
    setHistoryError(null)
    setShowHistory(false)
  }, [studySet.id])

  useEffect(() => {
    missedSentencesRef.current = missedSentences
  }, [missedSentences])

  const focusInput = useCallback(() => {
    inputRef.current?.focus()
  }, [])

  const loadHistory = useCallback(
    async (options?: { force?: boolean }) => {
      if (isHistoryLoading) return
      if (!options?.force && historyData) return

      setIsHistoryLoading(true)
      setHistoryError(null)
      try {
        const data = await getStudySetHistory(studySet.id.toString())
        setHistoryData(data)
      } catch (error) {
        console.error("Failed to load history:", error)
        setHistoryError("히스토리를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.")
      } finally {
        setIsHistoryLoading(false)
      }
    },
    [historyData, isHistoryLoading, studySet.id]
  )

  const handleToggleHistory = useCallback(() => {
    if (!showHistory) {
      void loadHistory()
    }
    setShowHistory((prev) => !prev)
  }, [loadHistory, showHistory])

  const finishSession = useCallback(async () => {
    if (isSubmitting) return
    setIsSubmitting(true)

    const latestMissedSentences = missedSentencesRef.current

    let didError = false
    try {
      const sessionData = await createStudySession(
        studySet.id.toString(),
        latestMissedSentences.map((s) => ({
          sentence_id: s.id!.toString(),
          user_input: s.userInput || "",
          korean: s.korean,
          bestAnswer: s.english,
        })),
      )

      onFinish({
        id: sessionData.id,
        setId: studySet.id,
        setTitle: studySet.title,
        weaknesses: sessionData.weaknesses,
        missedSentences: latestMissedSentences,
      })
      isFinishingRef.current = false
      return
    } catch (error) {
      didError = true
      console.error("Failed to save session:", error)
      alert("Failed to save session results")
    } finally {
      if (didError) {
        setIsSubmitting(false)
        isFinishingRef.current = false
      }
    }
  }, [isSubmitting, onFinish, studySet.id])

  const goToNext = useCallback(() => {
    if (isFinishingRef.current) return

    if (currentIndex < sentences.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setUserInput("")
      setState("typing")
      setAttempts([]) // Clear attempts for next sentence
      setShowHistory(false)
      setAiFeedback(null)
      setBestPractice(null)
      setImprovementPoints(null)
      // Focus input after state update
      setTimeout(() => inputRef.current?.focus(), 0)
    } else {
      isFinishingRef.current = true
      void finishSession()
    }
  }, [currentIndex, finishSession, sentences.length])

  const submitAnswer = useCallback(async () => {
    if (!userInput.trim()) return
    const sentenceId = currentSentence.id?.toString()
    if (!sentenceId) {
      console.error("Sentence id is missing. Cannot record history.")
      return
    }

    setAttempts((prev) => [...prev, userInput])
    setIsCheckingAnswer(true)
    setState("feedback")
    hasStreamedImprovementRef.current = false
    
    // Reset feedback states
    setAiFeedback(null)
    setBestPractice(null)
    setImprovementPoints(null)

    try {
      const result = await checkAnswerStream(
        currentSentence.korean,
        userInput,
        currentSentence.english,
        sentenceId,
        studySet.id.toString(),
        (event) => {
          if (event.type === "partial") {
            hasStreamedImprovementRef.current = true
            setImprovementPoints((prev) => (prev ?? "") + event.delta)
          }
        },
      )

      const historyTimestamp = new Date().toISOString()
      setHistoryData((prev) => {
        if (!prev) return prev
        const numericId = Number(sentenceId)
        const nextAttempt = {
          user_input: userInput,
          created_at: historyTimestamp,
          is_correct: result.is_correct,
        }
        const index = prev.findIndex((item) => item.sentence_id === numericId)
        if (index === -1) {
          return [
            ...prev,
            {
              sentence_id: numericId,
              korean: currentSentence.korean,
              english: currentSentence.english,
              attempts: [nextAttempt],
            },
          ]
        }
        const clone = [...prev]
        const target = clone[index]
        clone[index] = {
          ...target,
          attempts: [nextAttempt, ...target.attempts],
        }
        return clone
      })

      if (!result.is_correct) {
        setMissedSentences((prev) => [...prev, { ...currentSentence, userInput }])
        setAiFeedback(result.feedback || null)
        setBestPractice(result.best_practice || null)
        // Only fall back to final summary if streaming never produced content
        if (!hasStreamedImprovementRef.current) {
          setImprovementPoints(result.improvement_points || null)
        }
      } else {
        setAiFeedback(null)
        setBestPractice(null)
        setImprovementPoints(null)
      }
    } catch (error) {
      console.error("Error checking answer:", error)
      // Fallback to local diff if API fails
      const diff = computeDiff(userInput, currentSentence.english)
      const hasErrors = diff.some((d) => d.type !== "correct")
      if (hasErrors) {
        setMissedSentences((prev) => [...prev, { ...currentSentence, userInput }])
      }
      setAiFeedback(null)
      setBestPractice(null)
      setImprovementPoints(null)
    } finally {
      setIsCheckingAnswer(false)
    }
  }, [userInput, currentSentence, studySet.id])

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Handle Enter in feedback state to go to next
      if (e.key === "Enter" && state === "feedback") {
        e.preventDefault()
        goToNext()
        return
      }

      // Focus input when typing starts
      if (state === "typing" && !isFocused && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        focusInput()
      }

      // Toggle history (within session)
      if (e.metaKey && !e.shiftKey && e.key.toLowerCase() === "h" && state === "feedback") {
        e.preventDefault()
        handleToggleHistory()
      }

      // Open sentence history page (Cmd+Shift+H in feedback state)
      if (e.metaKey && e.shiftKey && e.key.toLowerCase() === "h" && state === "feedback") {
        e.preventDefault()
        window.open(`/history/${studySet.id}`, '_blank')
      }

      // Exit
      if (e.key === "Escape") {
        onExit()
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown)
    return () => window.removeEventListener("keydown", handleGlobalKeyDown)
  }, [state, isFocused, focusInput, goToNext, onExit, studySet.id, handleToggleHistory])

  // Initial focus
  useEffect(() => {
    focusInput()
  }, [focusInput])

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && state === "typing") {
      e.preventDefault()
      e.stopPropagation() // Prevent event from bubbling to global handler
      submitAnswer()
    }
  }

  const handleMobileSubmit = () => {
    if (state === "typing" && userInput.trim()) {
      submitAnswer()
    }
  }

  const handleMobileNext = () => {
    if (state === "feedback") {
      goToNext()
    }
  }


  if (isLoading || isSubmitting) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-zen-accent" />
        <p className="text-zen-sub">
          {isSubmitting ? "Analyzing your session..." : "Loading sentences..."}
        </p>
      </div>
    )
  }

  if (!currentSentence) return null

  return (
    <div className="w-full max-w-3xl flex flex-col items-center" onClick={focusInput}>
      {/* Progress indicator */}
      <div className="w-full mb-8">
        <div className="flex items-center justify-between text-sm text-zen-sub mb-2">
          <span>
            {currentIndex + 1} / {sentences.length}
          </span>
          <span>{studySet.title}</span>
        </div>
        <div className="h-0.5 bg-card rounded-full overflow-hidden">
          <div
            className="h-full bg-zen-accent transition-all duration-300"
            style={{ width: `${((currentIndex + (state === "feedback" ? 1 : 0)) / sentences.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Korean sentence */}
      <p className="text-xl text-zen-sub text-center mb-12 leading-relaxed">{currentSentence.korean}</p>

      {/* Input area */}
      <div className="w-full relative">
        {isCheckingAnswer && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 text-sm text-zen-sub">
            <Loader2 className="w-4 h-4 animate-spin" />
            AI is checking your answer...
          </div>
        )}
        {!isFocused && !userInput && state === "typing" && (
          <div
            className="absolute inset-0 flex items-center justify-center text-zen-sub cursor-text"
            onClick={focusInput}
          >
            <Keyboard className="w-4 h-4 mr-2" />
            click here or press any key to focus
          </div>
        )}

        <div className="relative">
          {state === "feedback" ? (
            <div
              className="w-full text-2xl bg-transparent text-zen-main text-center whitespace-pre-wrap break-words"
              style={{ minHeight: "2.5rem" }}
            >
              {userInput}
            </div>
          ) : (
            <textarea
              ref={inputRef as any}
              value={userInput}
              onChange={(e) => {
                if (state === "typing") {
                  setUserInput(e.target.value)
                  // Auto-resize
                  const target = e.target as HTMLTextAreaElement
                  target.style.height = "auto"
                  target.style.height = target.scrollHeight + "px"
                }
              }}
              onKeyDown={handleInputKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              className="w-full text-2xl bg-transparent text-zen-main text-center focus:outline-none resize-none"
              style={{
                minHeight: "2.5rem",
                maxHeight: "10rem",
                overflow: "hidden",
                caretColor: userInput ? "#a78bfa" : "transparent",
              }}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              rows={1}
            />
          )}
        </div>

        {state === "typing" && userInput.trim() && (
          <button
            onClick={handleMobileSubmit}
            className="mt-6 mx-auto block px-6 py-3 bg-zen-accent text-background font-medium rounded 
                       hover:bg-zen-accent/90 transition-colors md:hidden"
          >
            Submit
          </button>
        )}
      </div>

      {/* Feedback section */}
      {state === "feedback" && (
        <div className="w-full mt-12 space-y-6 animate-in fade-in duration-300">
          
          {/* Best Practice (if available) or Original Best Answer */}
          <div>
            <p className="text-sm text-zen-sub mb-2">
              {bestPractice ? "best practice" : "best answer"}
            </p>
            <p className="text-xl text-zen-accent text-center">
              {bestPractice || currentSentence.english}
            </p>
          </div>


          {/* Improvement Points */}
          {improvementPoints && (
            <div className="bg-zen-accent/10 border border-zen-accent/30 p-4 rounded mb-16">
              <p className="text-sm text-zen-accent mb-1">✨ improvement points</p>
              <p className="text-zen-main whitespace-pre-wrap leading-relaxed">{improvementPoints}</p>
            </div>
          )}

          {/* Fallback AI Feedback (if old format or generic) */}
          {!improvementPoints && aiFeedback && (
            <div className="bg-zen-accent/10 border border-zen-accent/30 p-4 rounded">
              <p className="text-sm text-zen-accent mb-1">✨ AI feedback</p>
              <p className="text-zen-main">{aiFeedback}</p>
            </div>
          )}

          <button
            onClick={handleMobileNext}
            className="mt-8 mx-auto block px-6 py-3 bg-zen-accent text-background font-medium rounded 
                       hover:bg-zen-accent/90 transition-colors md:hidden"
          >
            {currentIndex < sentences.length - 1 ? "Next" : "Finish"}
          </button>
        </div>
      )}

      {/* Bottom hint - hide on mobile since we have buttons now */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-2 text-sm text-zen-sub">
        <span className="px-2 py-1 border border-zen-sub/30 rounded text-xs">enter</span>
        <span>{state === "typing" ? "submit" : currentIndex < sentences.length - 1 ? "next" : "finish"}</span>
        {state === "feedback" && (
          <>
            <span className="mx-2 text-zen-sub/30">|</span>
            <span className="px-2 py-1 border border-zen-sub/30 rounded text-xs">⌘H</span>
            <span>sentence history</span>
            <span className="mx-2 text-zen-sub/30">|</span>
            <span className="px-2 py-1 border border-zen-sub/30 rounded text-xs">⇧⌘H</span>
            <span>full history</span>
          </>
        )}
        <span className="mx-2 text-zen-sub/30">|</span>
        <span className="px-2 py-1 border border-zen-sub/30 rounded text-xs">esc</span>
        <span>exit</span>
      </div>

      {/* History Modal */}
      {showHistory && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" 
          onClick={handleToggleHistory}
        >
          <div 
            className="bg-card border border-zen-sub/20 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-zen-sub/20">
              <h3 className="text-lg font-medium text-zen-main flex items-center gap-2">
                <History className="w-5 h-5" />
                Sentence History
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.open(`/history/${studySet.id}`, '_blank')}
                  className="text-sm text-zen-sub hover:text-zen-main transition-colors flex items-center gap-1 mr-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  full history
                </button>
                <button onClick={handleToggleHistory} className="text-zen-sub hover:text-zen-main transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="overflow-y-auto flex-1 p-0">
              <div className="p-4 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-zen-sub">Past attempts for this sentence</p>
                    <button
                      onClick={() => void loadHistory({ force: true })}
                      className="text-xs text-zen-sub hover:text-zen-main disabled:opacity-50 flex items-center gap-1"
                      disabled={isHistoryLoading}
                    >
                      <Loader2 className={`w-3 h-3 ${isHistoryLoading ? "animate-spin" : ""}`} />
                      refresh
                    </button>
                  </div>
                  
                  {historyError ? (
                    <div className="text-sm text-zen-error p-4 bg-zen-error/10 rounded">{historyError}</div>
                  ) : currentSentenceHistory && currentSentenceHistory.attempts.length > 0 ? (
                    <div className="space-y-3">
                      {currentSentenceHistory.attempts.map((attempt, i) => (
                        <div key={`${attempt.created_at}-${i}`} className="flex flex-col gap-1 p-3 rounded bg-zen-sub/5 hover:bg-zen-sub/10 transition-colors">
                          <div className="flex justify-between items-start">
                            <span className={`text-sm font-medium ${attempt.is_correct ? "text-zen-success" : "text-zen-error"}`}>
                              {attempt.is_correct ? "Correct" : "Incorrect"}
                            </span>
                            <span className="text-xs text-zen-sub">
                              {formatAttemptTimestamp(attempt.created_at)}
                            </span>
                          </div>
                          <p className={`text-base whitespace-pre-wrap break-words leading-relaxed ${attempt.is_correct ? "text-zen-main" : "text-zen-sub"}`}>
                            {attempt.user_input}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-zen-sub italic">
                      No history found for this sentence.
                    </div>
                  )}
                </div>

                {attempts.length > 1 && (
                  <div className="pt-4 border-t border-zen-sub/20">
                    <p className="text-sm text-zen-sub mb-3">Current session attempts</p>
                    <div className="space-y-2">
                      {attempts.slice(0, -1).map((attempt, i) => (
                        <div key={i} className="p-3 rounded bg-zen-sub/5 text-zen-main/80 text-sm whitespace-pre-wrap break-words leading-relaxed">
                          <span className="text-zen-sub mr-2">{i + 1}.</span>
                          {attempt}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
