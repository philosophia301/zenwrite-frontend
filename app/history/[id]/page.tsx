"use client"

import { HistoryView } from "@/components/views/history-view"
import { useParams } from "next/navigation"

export default function HistoryPage() {
  const params = useParams()
  const id = params?.id as string

  if (!id) return null

  return <HistoryView studySetId={id} />
}
