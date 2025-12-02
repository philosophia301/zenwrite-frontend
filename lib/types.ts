export type ViewState = "dashboard" | "creator" | "study" | "report"

export interface StudySet {
  id: string
  title: string
  createdAt: string
  accuracy: number
  sentenceCount: number
}

export interface Sentence {
  id?: string
  studySetId?: string
  korean: string
  english: string
  originalEnglish?: string // 사용자가 입력한 영어 원문 (교정 전)
  userInput?: string
}

export type WeaknessSeverity = "low" | "medium" | "high"

export interface WeaknessExample {
  korean: string
  student_input: string
  correction: string
  explanation: string
}

export interface WeaknessDetail {
  title: string
  issue_summary: string
  korean_reason: string
  fix_tip: string
  severity: WeaknessSeverity
  student_examples: WeaknessExample[]
}

export interface StudySession {
  id?: string
  setId?: string
  setTitle?: string
  weaknesses: WeaknessDetail[]
  missedSentences: Sentence[]
}

export interface DiffSegment {
  text: string
  type: "correct" | "error" | "missing" | "extra"
}

export interface Attempt {
  user_input: string
  created_at: string
  is_correct: boolean
}

export interface SentenceHistory {
  sentence_id: number
  korean: string
  english: string
  attempts: Attempt[]
}
