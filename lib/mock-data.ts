import type { Sentence, StudySession, StudySet } from "./types"

export const mockStudySets: StudySet[] = [
  {
    id: "1",
    title: "Korean Philosophy Quotes",
    createdAt: "2024-01-15T00:00:00.000Z",
    accuracy: 78,
    sentenceCount: 10,
  },
  {
    id: "2",
    title: "Daily Conversation Practice",
    createdAt: "2024-01-10T00:00:00.000Z",
    accuracy: 85,
    sentenceCount: 15,
  },
  {
    id: "3",
    title: "Business Email Phrases",
    createdAt: "2024-01-05T00:00:00.000Z",
    accuracy: 72,
    sentenceCount: 8,
  },
]

export const mockSentences: Sentence[] = [
  {
    id: "1",
    korean: "우리는 이성적이지 않고 환상에 사로잡혀 있어서는 안 됩니다.",
    english: "We must not be irrational or caught up in illusions.",
  },
  {
    id: "2",
    korean: "성공은 준비와 기회가 만날 때 일어납니다.",
    english: "Success happens when preparation meets opportunity.",
  },
  {
    id: "3",
    korean: "매일 조금씩 발전하는 것이 중요합니다.",
    english: "It is important to improve a little every day.",
  },
]

export const mockSession: StudySession = {
  setId: "1",
  setTitle: "Korean Philosophy Quotes",
  weaknesses: [
    {
      title: "주어 생략 습관",
      issue_summary: "자기 소개 문장에서 이름을 반복하지 않아 문장이 뜬금없이 느껴졌어요.",
      korean_reason: "한국어에서는 문맥으로 주어를 생략해도 자연스럽지만, 영어에서는 처음 언급할 때 명확한 주어가 필요합니다.",
      fix_tip: "영어에서 새로운 주제를 소개할 때는 이름이나 직함을 먼저 말한 뒤 추가 정보를 붙이세요.",
      severity: "medium",
      student_examples: [
        {
          korean: "저는 김은종, 1번 지원자입니다.",
          student_input: "I am candidate number 1.",
          correction: "I am Kim Eun-jong, candidate number 1.",
          explanation: "이름을 명시해야 상대가 누군지 바로 이해할 수 있습니다.",
        },
      ],
    },
    {
      title: "불필요한 반복",
      issue_summary: "'hello~'를 여러 번 반복해 의미 전달이 흐려졌어요.",
      korean_reason: "한국어에서 친근감을 주는 반복 표현이 영어에서는 산만하게 느껴질 수 있습니다.",
      fix_tip: "핵심 메시지를 한 문장으로 명확하게 정리하고 필요하면 추가 문장으로 보충하세요.",
      severity: "low",
      student_examples: [
        {
          korean: "안녕하세요~ 안녕하세요~",
          student_input: "hello~ hello~",
          correction: "Hello.",
          explanation: "~ 같은 기호 대신 문장부호로 마무리하세요.",
        },
      ],
    },
  ],
  missedSentences: [mockSentences[0], mockSentences[2]],
}
