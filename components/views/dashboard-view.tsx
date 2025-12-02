"use client"

import { deleteStudySet, getStudySets, updateStudySetTitle } from "@/lib/api"
import type { StudySet } from "@/lib/types"
import { Calendar, Check, History, Loader2, Pencil, Plus, Target, Trash2, X } from "lucide-react"
import { useEffect, useState } from "react"

interface DashboardViewProps {
  onCreateNew: () => void
  onStartSet: (set: StudySet) => void
  onViewHistory: (set: StudySet) => void
}

export function DashboardView({ onCreateNew, onStartSet, onViewHistory }: DashboardViewProps) {
  const [studySets, setStudySets] = useState<StudySet[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingSetId, setEditingSetId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")

  useEffect(() => {
    loadStudySets()
  }, [])

  const loadStudySets = () => {
    setIsLoading(true)
    getStudySets()
      .then(setStudySets)
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false))
  }

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(dateObj)
  }

  const handleEditClick = (e: React.MouseEvent, set: StudySet) => {
    e.stopPropagation()
    setEditingSetId(set.id)
    setEditTitle(set.title)
  }

  const handleCancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingSetId(null)
    setEditTitle("")
  }

  const handleSaveTitle = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!editTitle.trim()) return

    try {
      await updateStudySetTitle(id, editTitle)
      setStudySets(studySets.map(s => s.id === id ? { ...s, title: editTitle } : s))
      setEditingSetId(null)
    } catch (error) {
      console.error("Failed to update title:", error)
      alert("Failed to update title")
    }
  }

  const handleDeleteClick = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!confirm("Are you sure you want to delete this study set?")) return

    try {
      await deleteStudySet(id)
      setStudySets(studySets.filter(s => s.id !== id))
    } catch (error) {
      console.error("Failed to delete study set:", error)
      alert("Failed to delete study set")
    }
  }

  const handleHistoryClick = (e: React.MouseEvent, set: StudySet) => {
    e.stopPropagation()
    onViewHistory(set)
  }

  return (
    <div className="w-full max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl text-zen-main">study sets</h1>
        <button
          onClick={onCreateNew}
          className="flex items-center gap-2 px-4 py-2 bg-zen-accent text-zen-bg rounded hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          new set
        </button>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-zen-accent" />
          </div>
        ) : (
          <>
            {studySets.map((set) => (
              <div
                key={set.id}
                onClick={() => onStartSet(set)}
                className="w-full flex items-center justify-between p-4 rounded bg-card hover:bg-secondary transition-colors text-left group cursor-pointer relative"
              >
                <div className="flex-1 pr-4">
                  {editingSetId === set.id ? (
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="bg-transparent border-b border-zen-accent focus:outline-none text-zen-main w-full"
                        autoFocus
                      />
                      <button onClick={(e) => handleSaveTitle(e, set.id)} className="text-zen-success hover:text-zen-success/80">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={handleCancelEdit} className="text-zen-error hover:text-zen-error/80">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 group/title">
                      <h3 className="text-zen-main group-hover:text-zen-accent transition-colors">{set.title}</h3>
                      <button 
                        onClick={(e) => handleEditClick(e, set)}
                        className="opacity-0 group-hover/title:opacity-100 text-zen-sub hover:text-zen-main transition-opacity"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 mt-1 text-sm text-zen-sub">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(set.createdAt)}
                    </span>
                    <span>{set.sentenceCount} sentences</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-zen-sub" />
                    <span
                      className={`text-lg ${set.accuracy >= 80 ? "text-zen-success" : set.accuracy >= 60 ? "text-zen-accent" : "text-zen-error"}`}
                    >
                      {set.accuracy}%
                    </span>
                  </div>
                  
                  <button 
                    onClick={(e) => handleHistoryClick(e, set)}
                    className="opacity-0 group-hover:opacity-100 text-zen-sub hover:text-zen-main transition-opacity p-2"
                    title="View history"
                  >
                    <History className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={(e) => handleDeleteClick(e, set.id)}
                    className="opacity-0 group-hover:opacity-100 text-zen-sub hover:text-zen-error transition-opacity p-2"
                    title="Delete study set"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {studySets.length === 0 && (
              <div className="text-center py-12 text-zen-sub">
                <p>no study sets yet</p>
                <p className="text-sm mt-2">create your first set to get started</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
