import type { DiffSegment } from "./types"

export function computeDiff(userInput: string, correctAnswer: string): DiffSegment[] {
  const userWords = userInput.toLowerCase().split(/\s+/)
  const correctWords = correctAnswer.toLowerCase().split(/\s+/)
  const segments: DiffSegment[] = []

  let i = 0
  let j = 0

  while (i < userWords.length || j < correctWords.length) {
    if (i >= userWords.length) {
      segments.push({ text: correctWords[j], type: "missing" })
      j++
    } else if (j >= correctWords.length) {
      segments.push({ text: userWords[i], type: "extra" })
      i++
    } else if (userWords[i] === correctWords[j]) {
      segments.push({ text: correctWords[j], type: "correct" })
      i++
      j++
    } else {
      const userWordInCorrect = correctWords.slice(j).indexOf(userWords[i])
      const correctWordInUser = userWords.slice(i).indexOf(correctWords[j])

      if (userWordInCorrect === -1 && correctWordInUser === -1) {
        segments.push({ text: userWords[i], type: "error" })
        segments.push({ text: correctWords[j], type: "missing" })
        i++
        j++
      } else if (userWordInCorrect !== -1 && (correctWordInUser === -1 || userWordInCorrect <= correctWordInUser)) {
        for (let k = 0; k < userWordInCorrect; k++) {
          segments.push({ text: correctWords[j + k], type: "missing" })
        }
        j += userWordInCorrect
      } else {
        for (let k = 0; k < correctWordInUser; k++) {
          segments.push({ text: userWords[i + k], type: "extra" })
        }
        i += correctWordInUser
      }
    }
  }

  return segments
}
