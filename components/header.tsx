"use client"

import { User, Clock, PenLine, Home, Plus, BookOpen } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface HeaderProps {
  totalTime?: string
  wordsWritten?: number
}

export function Header({ totalTime = "2h 34m", wordsWritten = 1842 }: HeaderProps) {
  const pathname = usePathname()
  
  const isActive = (path: string) => {
      if (path === "/dashboard" && pathname === "/") return true
      return pathname?.startsWith(path)
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-8 py-4 md:py-6">
      <div className="flex items-center gap-4 md:gap-6">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-zen-accent hover:opacity-80 transition-opacity"
        >
          <PenLine className="w-5 h-5 md:w-6 md:h-6" />
          <span className="text-base md:text-lg font-medium hidden sm:inline">zenwrite</span>
        </Link>

        <nav className="flex items-center gap-3 md:gap-4 text-zen-sub">
          <Link
            href="/dashboard"
            className={`flex items-center gap-1.5 hover:text-zen-main transition-colors ${isActive("/dashboard") ? "text-zen-accent" : ""}`}
          >
            <Home className="w-4 h-4" />
          </Link>
          <Link
            href="/creator"
            className={`flex items-center gap-1.5 hover:text-zen-main transition-colors ${isActive("/creator") ? "text-zen-accent" : ""}`}
          >
            <Plus className="w-4 h-4" />
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="hidden sm:flex items-center gap-3 md:gap-4 text-zen-sub text-xs md:text-sm">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 md:w-4 md:h-4" />
            {totalTime}
          </span>
          <span className="flex items-center gap-1.5">
            <PenLine className="w-3.5 h-3.5 md:w-4 md:h-4" />
            {wordsWritten.toLocaleString()}
          </span>
        </div>
        <button className="text-zen-sub hover:text-zen-main transition-colors">
          <User className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}
