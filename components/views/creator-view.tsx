"use client"

import { createStudySet, previewStudySet } from "@/lib/api"
import type { Sentence, StudySet } from "@/lib/types"
import { ArrowLeft, Languages, Loader2, Save, X } from "lucide-react"
import { useState } from "react"

interface CreatorViewProps {
  onSave: (set: StudySet) => void
  onCancel: () => void
}

export function CreatorView({ onSave, onCancel }: CreatorViewProps) {
  const [sourceText, setSourceText] = useState("")
  const [title, setTitle] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [processedSentences, setProcessedSentences] = useState<Sentence[]>([])
  const [previewText, setPreviewText] = useState("")
  const [detectedMode, setDetectedMode] = useState<"korean" | "english" | null>(null)

  const handleAnalyze = async () => {
    if (!sourceText.trim()) return

    setIsProcessing(true)
    setPreviewText("")
    setDetectedMode(null)
    try {
      const result = await previewStudySet(sourceText)
      setProcessedSentences(result.sentences)
      setDetectedMode(result.detectedMode)
      setPreviewText(result.sentences.map((s) => s.english).join("\n\n"))
    } catch (error) {
      console.error("Preview failed:", error)
      setPreviewText("Failed to generate preview. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleSave = async () => {
    let finalSentences = processedSentences
    const isKoreanSource = (detectedMode ?? "korean") === "korean"
    
    if (previewText) {
      const lines = previewText.split(/\n+/).filter(line => line.trim())
      if (lines.length === processedSentences.length) {
        finalSentences = processedSentences.map((s, i) => ({
          ...s,
          english: lines[i].trim()
        }))
      } else {
        const sourceLines = sourceText.split(/\n+/).filter(s => s.trim())
        finalSentences = lines.map((line, i) => ({
          korean: isKoreanSource ? (sourceLines[i] || "") : "",
          english: line.trim()
        }))
      }
    }

    if (!finalSentences.length) return

    try {
      const finalTitle = title.trim() || sourceText.split("\n")[0].slice(0, 40) + (sourceText.length > 40 ? "..." : "")
      const initialSessionData = detectedMode === "english"
        ? {
            originalEnglish: sourceText.split("\n").filter((s) => s.trim()),
          }
        : undefined

      const newSet = await createStudySet(finalTitle, finalSentences, initialSessionData)
      onSave(newSet)
    } catch (error) {
      console.error("Failed to save:", error)
      alert("Failed to save study set")
    }
  }

  return (
    <div className="w-full max-w-5xl px-4">
      <div className="flex items-center justify-between mb-6">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter study set title"
          className="text-xl md:text-2xl text-zen-main bg-transparent border-none focus:outline-none placeholder:text-zen-sub/50 w-full mr-4"
        />
        <button onClick={onCancel} className="text-zen-sub hover:text-zen-main transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Pane - Input */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm text-zen-sub">source text</label>
            <div className="flex items-center gap-2 text-sm text-zen-sub">
              <Languages className="w-4 h-4" />
              <span>
                {detectedMode
                  ? `detected: ${detectedMode === "korean" ? "Korean → English" : "English → Korean"}`
                  : "auto detect"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <textarea
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value)
                if (processedSentences.length || previewText) {
                  setProcessedSentences([])
                  setPreviewText("")
                  setDetectedMode(null)
                }
              }}
              placeholder="Paste Korean or English text..."
              className="w-full h-48 lg:h-80 p-4 bg-card text-zen-main placeholder:text-zen-sub rounded resize-none focus:outline-none focus:ring-1 focus:ring-zen-accent"
            />
            <div className="flex justify-end">
              <button
                onClick={handleAnalyze}
                disabled={!sourceText.trim() || isProcessing || !!previewText}
                className="px-4 py-2 bg-zen-accent text-zen-bg rounded shadow-lg hover:opacity-90 transition-opacity text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Analyze
              </button>
            </div>
          </div>
        </div>

        {/* Right Pane - Preview */}
        <div className="space-y-4">
          <label className="text-sm text-zen-sub block">
            {detectedMode === "english" ? "corrected english" : "translated english"}
          </label>

          <div className="flex flex-col gap-3">
            {isProcessing ? (
              <div className="w-full h-48 lg:h-80 p-4 bg-card rounded flex flex-col items-center justify-center space-y-4 text-zen-sub">
                <Loader2 className="w-8 h-8 animate-spin text-zen-accent" />
                <p>AI is analyzing your text...</p>
              </div>
            ) : (
              <textarea
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
                placeholder="Result will appear here..."
                className="w-full h-48 lg:h-80 p-4 bg-card text-zen-main placeholder:text-zen-sub rounded resize-none focus:outline-none focus:ring-1 focus:ring-zen-accent"
                disabled={isProcessing}
              />
            )}
            
            <div className="flex justify-start">
              <button
                onClick={() => {
                  setSourceText(previewText)
                  setPreviewText("")
                  setProcessedSentences([])
                  setDetectedMode(null)
                }}
                disabled={!previewText}
                className="px-4 py-2 bg-card border border-zen-sub/20 text-zen-sub hover:text-zen-main hover:border-zen-sub/40 rounded transition-all text-sm font-medium flex items-center gap-2 disabled:opacity-0"
              >
                <ArrowLeft className="w-4 h-4" />
                Move to Source
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-center mt-8">
        <button
          onClick={handleSave}
          disabled={!previewText || isProcessing}
          className="flex items-center gap-2 px-6 py-3 bg-zen-accent text-zen-bg rounded hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          save & start
        </button>
      </div>
    </div>
  )
}
