'use client'

import Link from 'next/link'
import { useAuthStore } from '@/stores/authStore'
import { useEffect, useState } from 'react'

// Shorten wallet address for display: 0x1234...5678
function shortenAddress(address: string, short?: boolean): string {
  if (!address) return ''
  if (short) return `${address.slice(0, 4)}...${address.slice(-3)}`
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function Header() {
  const { user, isAuthenticated, logout, checkAuth, isLoading } = useAuthStore()
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [checkAuth])

  const copyAddress = async () => {
    if (user?.walletAddress) {
      await navigator.clipboard.writeText(user.walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const navItemClass = "text-slate-400 hover:text-white transition-all text-sm font-bold tracking-wide";

  // Prevent hydration mismatch
  if (!mounted) return null;

  return (
    <header className="sticky top-2 sm:top-4 z-40 flex justify-center px-3 sm:px-4 pointer-events-none mt-3 sm:mt-6 mb-4 sm:mb-8">
      <div className="glass-panel rounded-lg px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between pointer-events-auto shadow-xl w-full max-w-5xl bg-[#1e293b]/90 backdrop-blur-md border-slate-700/50">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg overflow-hidden transition-transform group-hover:scale-105 duration-300 border border-primary-500/20 shadow-lg shadow-primary-500/10 bg-slate-900 flex items-center justify-center p-0.5">
            <img
              src="/logo.png"
              alt="Logo"
              className="w-full h-full object-cover rounded-sm sm:rounded-md"
            />
          </div>
          <span className="text-sm sm:text-lg font-bold text-white tracking-tight hidden sm:block">
            IF I&apos;M <span className="text-[#ADFF00] glow-text-primary">DEV</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden sm:flex items-center gap-4 md:gap-8">
          <Link href="/" className={navItemClass}>
            发射台
          </Link>

          {/* Social Links */}
          <div className="flex items-center gap-2">
            <a
              href="https://t.me/dsa885"
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-slate-400 hover:text-[#26A5E4] transition-colors"
              title="Telegram"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
            </a>
            <a
              href="https://x.com/hunterweb303"
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-slate-400 hover:text-white transition-colors"
              title="X (Twitter)"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
          </div>

          {!isLoading && (
            <>
              {isAuthenticated ? (
                <div className="flex items-center gap-2 md:gap-4">
                  <Link href="/history" className={navItemClass}>
                    历史记录
                  </Link>
                  <div className="h-4 w-px bg-slate-700" />
                  {/* Wallet Address Display */}
                  <button
                    onClick={copyAddress}
                    className="flex items-center gap-2 px-2 md:px-3 py-1.5 bg-slate-800/80 rounded-lg border border-slate-700 hover:border-[#ADFF00]/50 transition-all group"
                    title={user?.walletAddress}
                  >
                    <div className="w-2 h-2 bg-[#ADFF00] rounded-full shadow-[0_0_8px_#ADFF00] animate-pulse" />
                    <span className="text-xs font-mono text-slate-300 group-hover:text-white transition-colors">
                      {user?.walletAddress ? shortenAddress(user.walletAddress) : ''}
                    </span>
                    {copied ? (
                      <svg className="w-3.5 h-3.5 text-[#ADFF00]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={logout}
                    className="text-slate-500 hover:text-red-400 transition-colors text-xs font-bold tracking-wide"
                  >
                    断开
                  </button>
                </div>
              ) : (
                <Link href="/auth">
                  <button className="px-4 md:px-5 py-2 bg-[#ADFF00] text-slate-950 rounded-md text-xs font-bold hover:bg-[#bef264] transition-all transform hover:-translate-y-0.5 shadow-lg shadow-lime-900/20">
                    连接钱包
                  </button>
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Mobile Navigation */}
        <div className="flex sm:hidden items-center gap-2">
          {!isLoading && isAuthenticated && (
            <button
              onClick={copyAddress}
              className="flex items-center gap-1.5 px-2 py-1 bg-slate-800/80 rounded-md border border-slate-700"
            >
              <div className="w-1.5 h-1.5 bg-[#ADFF00] rounded-full animate-pulse" />
              <span className="text-[10px] font-mono text-slate-300">
                {user?.walletAddress ? shortenAddress(user.walletAddress, true) : ''}
              </span>
            </button>
          )}
          {!isLoading && !isAuthenticated && (
            <Link href="/auth">
              <button className="px-3 py-1.5 bg-[#ADFF00] text-slate-950 rounded-md text-[10px] font-bold">
                连接
              </button>
            </Link>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-400 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-3 right-3 mt-2 bg-[#1e293b]/95 backdrop-blur-md rounded-lg border border-slate-700/50 shadow-xl pointer-events-auto sm:hidden">
          <div className="p-3 space-y-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-md"
            >
              发射台
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  href="/history"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-md"
                >
                  历史记录
                </Link>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="block w-full text-left px-3 py-2 text-sm font-bold text-red-400 hover:bg-slate-800/50 rounded-md"
                >
                  断开连接
                </button>
              </>
            )}
            {/* Social Links */}
            <div className="flex items-center gap-3 px-3 pt-2 border-t border-slate-700/50">
              <a
                href="https://t.me/dsa885"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-[#26A5E4] transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
              </a>
              <a
                href="https://x.com/hunterweb303"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
