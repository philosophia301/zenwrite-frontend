import type React from "react"
import type { Metadata, Viewport } from "next"
import { Roboto_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Header } from "@/components/header"

// <CHANGE> Use Roboto Mono for terminal vibe
const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Zen Writing Practice",
  description: "Minimalist English writing practice inspired by Monkeytype",
}

export const viewport: Viewport = {
  themeColor: "#323437",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${robotoMono.className} antialiased min-h-screen bg-zen-bg text-zen-main flex flex-col`}>
        <Header />
        <main className="flex-1 flex flex-col items-center px-4 py-8">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  )
}
