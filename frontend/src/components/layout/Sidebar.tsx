'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/stores/authStore'
import { useEffect, useState } from 'react'

export function Sidebar() {
  const pathname = usePathname()
  const { isAuthenticated, checkAuth } = useAuthStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [checkAuth])

  const navItems = [
    {
      name: '首页', path: '/', icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      name: '创建', path: '/create', icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      )
    },
    {
      name: '排行榜', path: '/leaderboard', icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
    {
      name: '资产', path: '/assets', requiresAuth: true, icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      )
    },
  ]

  return (
    <aside className="fixed left-0 top-0 h-screen w-24 bg-[#0B1120] border-r border-[#1e293b] flex flex-col items-center py-8 z-40">
      <Link href="/" className="mb-10 block">
        <div className="w-16 h-16 rounded-2xl overflow-hidden hover:scale-110 transition-transform cursor-pointer border-2 border-primary-500/20 shadow-xl shadow-primary-500/10 bg-slate-900 flex items-center justify-center p-0.5">
          <img
            src="/logo.png"
            alt="IF I'M DEV"
            className="w-full h-full object-cover rounded-xl"
          />
        </div>
      </Link>

      <nav className="flex flex-col gap-6 w-full px-2">
        {navItems.map((item) => {
          // For auth-required items, redirect to auth if not logged in
          const href = (item.requiresAuth && mounted && !isAuthenticated)
            ? '/auth?redirect=' + item.path
            : item.path

          const isActive = pathname === item.path

          return (
            <Link
              key={item.path}
              href={href}
              className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 group
                ${isActive
                  ? 'bg-[#1e293b] text-[#ADFF00]'
                  : 'text-slate-500 hover:text-slate-200 hover:bg-[#1e293b]/50'
                }`}
            >
              <div className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </div>
              <span className="text-[13px] font-bold tracking-wide text-center whitespace-nowrap">
                {item.name}
                {item.requiresAuth && mounted && !isAuthenticated && (
                  <span className="text-[8px] text-slate-600 block">需登录</span>
                )}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4 px-2 w-full pb-6">
        <div className="w-full h-px bg-[#1e293b]"></div>
        <Link
          href="/history"
          className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 group
            ${pathname === '/history'
              ? 'bg-[#1e293b] text-[#ADFF00]'
              : 'text-slate-500 hover:text-slate-200 hover:bg-[#1e293b]/50'
            }`}
        >
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[13px] font-bold">历史</span>
        </Link>
      </div>
    </aside>
  )
}
