import { Sentence, SentenceHistory, StudySession, StudySet, WeaknessDetail } from "./types"

const DEFAULT_API_URL = "http://localhost:8000/api"
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/+$/, "")

const severityValues: WeaknessDetail["severity"][] = ["low", "medium", "high"]

const normalizeWeaknesses = (raw: unknown): WeaknessDetail[] => {
  if (!Array.isArray(raw)) return []

  return raw.map((item) => {
    const severityCandidate = (item as any)?.severity as WeaknessDetail["severity"] | undefined
    const severity = severityCandidate && severityValues.includes(severityCandidate) ? severityCandidate : "medium"

    const examples = Array.isArray((item as any)?.student_examples)
      ? (item as any).student_examples.map((example: any) => ({
          korean: example?.korean ?? "",
          student_input: example?.student_input ?? "",
          correction: example?.correction ?? "",
          explanation: example?.explanation ?? "",
        }))
      : []

    return {
      title: (item as any)?.title ?? "표현 다듬기",
      issue_summary: (item as any)?.issue_summary ?? "",
      korean_reason: (item as any)?.korean_reason ?? (item as any)?.issue_summary ?? "",
      fix_tip: (item as any)?.fix_tip ?? "",
      severity,
      student_examples: examples,
    }
  })
}

export async function getStudySets(): Promise<StudySet[]> {
  const res = await fetch(`${API_BASE_URL}/study-sets`)
  if (!res.ok) throw new Error("Failed to fetch study sets")
  return res.json()
}

export async function getStudySet(id: string): Promise<StudySet> {
  const res = await fetch(`${API_BASE_URL}/study-sets/${id}`)
  if (!res.ok) throw new Error("Failed to fetch study set")
  return res.json()
}

export async function getStudySetSentences(id: string): Promise<Sentence[]> {
  const res = await fetch(`${API_BASE_URL}/study-sets/${id}/sentences`)
  if (!res.ok) throw new Error("Failed to fetch sentences")
  return res.json()
}

export async function previewStudySet(
  text: string,
): Promise<{ sentences: Sentence[]; detectedMode: "korean" | "english" }> {
  const res = await fetch(`${API_BASE_URL}/study-sets/preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error("Failed to generate preview")
  const data = await res.json()
  return {
    sentences: data.sentences ?? [],
    detectedMode: data.detected_mode === "english" ? "english" : "korean",
  }
}

export async function createStudySet(
  title: string,
  sentences: Sentence[],
  initialSessionData?: {
    originalEnglish?: string[]
  }
): Promise<StudySet> {
  const res = await fetch(`${API_BASE_URL}/study-sets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, sentences, initialSessionData }),
  })
  if (!res.ok) throw new Error("Failed to create study set")
  return res.json()
}

export async function updateStudySetTitle(id: string, title: string): Promise<StudySet> {
  const res = await fetch(`${API_BASE_URL}/study-sets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  })
  if (!res.ok) throw new Error("Failed to update study set")
  return res.json()
}

export async function deleteStudySet(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/study-sets/${id}`, {
    method: "DELETE",
  })
  if (!res.ok) throw new Error("Failed to delete study set")
}

export async function getStudySetHistory(id: string): Promise<SentenceHistory[]> {
  const res = await fetch(`${API_BASE_URL}/study-sets/${id}/history`)
  if (!res.ok) throw new Error("Failed to fetch history")
  return res.json()
}

export async function createStudySession(
  studySetId: string,
  missedSentences: { sentence_id: string; user_input: string; korean: string; bestAnswer: string }[],
): Promise<{ id: string; weaknesses: WeaknessDetail[] }> {
  const res = await fetch(`${API_BASE_URL}/study-sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      study_set_id: studySetId,
      missed_sentences: missedSentences,
    }),
  })
  if (!res.ok) throw new Error("Failed to save session")
  const data = await res.json()
  return {
    id: data.id.toString(),
    weaknesses: normalizeWeaknesses(data.weaknesses),
  }
}

interface FinalCheckAnswerPayload {
  is_correct: boolean
  best_practice?: string
  improvement_points?: string
  feedback?: string
}

type CheckAnswerEvent =
  | { type: "partial"; delta: string }
  | { type: "done" }

interface CheckAnswerRequestPayload {
  korean: string
  user_input: string
  best_answer: string
  sentence_id: number
  study_set_id: number
}

async function fetchFinalAnswer(payload: CheckAnswerRequestPayload): Promise<FinalCheckAnswerPayload> {
  const res = await fetch(`${API_BASE_URL}/study-sessions/check-answer/final`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify(payload),
  })

  if (!res.ok) throw new Error("Failed to fetch final answer summary")

  const data = await res.json()
  return {
    is_correct: data.is_correct,
    best_practice: data.best_practice,
    improvement_points: data.improvement_points,
    feedback: data.feedback,
  }
}

export async function checkAnswerStream(
  korean: string,
  userInput: string,
  bestAnswer: string,
  sentenceId: string,
  studySetId: string,
  onEvent: (event: CheckAnswerEvent) => void
): Promise<{ is_correct: boolean; feedback?: string; best_practice?: string; improvement_points?: string }> {
  const payload: CheckAnswerRequestPayload = {
    korean,
    user_input: userInput,
    best_answer: bestAnswer,
    sentence_id: Number(sentenceId),
    study_set_id: Number(studySetId),
  }

  const res = await fetch(`${API_BASE_URL}/study-sessions/check-answer/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify(payload),
  })

  if (!res.ok) throw new Error("Failed to check answer")

  const reader = res.body?.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let streamCompleted = false

  const processBuffer = () => {
    const chunks = buffer.split("\n\n")
    buffer = chunks.pop() ?? ""
    for (const chunk of chunks) {
      const trimmed = chunk.trim()
      if (!trimmed.startsWith("data:")) continue
      const payload = trimmed.slice(5).trim()
      if (!payload) continue
      try {
        const event = JSON.parse(payload) as CheckAnswerEvent
        onEvent(event)
        if (event.type === "done") {
          streamCompleted = true
        }
      } catch (e) {
        console.error("Failed to parse stream event", e)
      }
    }
  }

  if (reader) {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      processBuffer()
    }
  } else {
    buffer = await res.text()
    processBuffer()
  }

  if (!streamCompleted) {
    onEvent({ type: "done" })
  }

  const finalPayload = await fetchFinalAnswer(payload)
  return {
    is_correct: finalPayload.is_correct,
    best_practice: finalPayload.best_practice,
    improvement_points: finalPayload.improvement_points,
    feedback: finalPayload.feedback,
  }
}

export async function checkAnswer(
  korean: string,
  userInput: string,
  bestAnswer: string,
  sentenceId: string,
  studySetId: string,
): Promise<{ is_correct: boolean; feedback?: string; best_practice?: string; improvement_points?: string }> {
  // Legacy wrapper if needed, or just use checkAnswerStream without callback
  return checkAnswerStream(korean, userInput, bestAnswer, sentenceId, studySetId, () => {})
}

export async function getStudySession(id: string): Promise<StudySession> {
  const res = await fetch(`${API_BASE_URL}/study-sessions/${id}`)
  if (!res.ok) throw new Error("Failed to fetch session")
  const data = await res.json()
  
  return {
    id: data.id.toString(),
    setId: data.study_set_id.toString(),
    setTitle: data.study_set_title,
    weaknesses: normalizeWeaknesses(data.weaknesses),
    missedSentences: data.missed_sentences.map((ms: any) => ({
      id: ms.id.toString(),
      korean: ms.korean,
      english: ms.correct_english,
      userInput: ms.user_input
    }))
  }
}
