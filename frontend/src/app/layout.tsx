import type { Metadata } from 'next'
import { Inter, Outfit, JetBrains_Mono } from 'next/font/google'
import '@/styles/globals.css'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Ticker } from '@/components/layout/Ticker'

const inter = Inter({ subsets: ['latin'] })
const outfit = Outfit({ subsets: ['latin'] })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: "IF I'M DEV - BSC Clean Launch",
  description: 'Fair Launch Platform on BSC',
  icons: {
    icon: '/favicon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.className} bg-[#0B1120] text-white min-h-screen overflow-hidden`}>
        {/* Sidebar - Fixed Left */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="pl-24 flex flex-col h-screen overflow-hidden">
          {/* Top Ticker */}
          <Ticker />

          {/* Scrollable Page Content */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
            {/* Header is visually overlaying or part of the flow. */}
            <Header />

            <div className="container mx-auto px-6 py-6 pb-24 max-w-[1600px]">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
