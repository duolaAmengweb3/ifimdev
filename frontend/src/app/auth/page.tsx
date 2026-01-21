'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useAuthStore } from '@/stores/authStore'

const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少 6 位'),
})

const registerSchema = loginSchema.extend({
  nickname: z.string().optional(),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码不一致',
  path: ['confirmPassword'],
})

type LoginForm = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>

function AuthPageContent() {
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, register: registerUser, isAuthenticated } = useAuthStore()

  const redirectUrl = searchParams.get('redirect') || '/'

  useEffect(() => {
    if (isAuthenticated) {
      router.push(redirectUrl)
    }
  }, [isAuthenticated, router, redirectUrl])

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const handleLogin = async (data: LoginForm) => {
    setIsLoading(true)
    setError('')
    try {
      await login(data.email, data.password)
      router.push(redirectUrl)
    } catch (err: any) {
      setError(err.response?.data?.error || '登录失败，请检查邮箱和密码')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (data: RegisterForm) => {
    setIsLoading(true)
    setError('')
    try {
      await registerUser(data.email, data.password, data.nickname)
      router.push(redirectUrl)
    } catch (err: any) {
      setError(err.response?.data?.error || '注册失败，请稍后重试')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <div className="w-16 h-16 bg-[#ADFF00] rounded-2xl flex items-center justify-center shadow-lg shadow-lime-900/30 mx-auto hover:scale-105 transition-transform">
              <span className="text-slate-950 font-black text-xl">IF</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-white mb-2">
            {isLogin ? '连接钱包' : '创建钱包'}
          </h1>
          <p className="text-slate-500 text-sm">
            {isLogin ? '登录以继续你的 Dev 之旅' : '注册后自动生成专属钱包地址'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden shadow-2xl">
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-700/50">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                isLogin
                  ? 'text-[#ADFF00]'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              登录
              {isLogin && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-[#ADFF00] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                !isLogin
                  ? 'text-[#ADFF00]'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              注册
              {!isLogin && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-[#ADFF00] rounded-full" />
              )}
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6">
            {error && (
              <div className="mb-5 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            {isLogin ? (
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                    邮箱地址
                  </label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#ADFF00]/50 focus:ring-1 focus:ring-[#ADFF00]/20 transition-all"
                    {...loginForm.register('email')}
                  />
                  {loginForm.formState.errors.email && (
                    <p className="mt-2 text-xs text-red-400">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                    密码
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#ADFF00]/50 focus:ring-1 focus:ring-[#ADFF00]/20 transition-all"
                    {...loginForm.register('password')}
                  />
                  {loginForm.formState.errors.password && (
                    <p className="mt-2 text-xs text-red-400">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-[#ADFF00] text-slate-950 rounded-xl font-bold text-sm hover:bg-[#bef264] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-lime-900/20 hover:shadow-lime-900/30 hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      连接中...
                    </span>
                  ) : (
                    '连接钱包'
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                    邮箱地址
                  </label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#ADFF00]/50 focus:ring-1 focus:ring-[#ADFF00]/20 transition-all"
                    {...registerForm.register('email')}
                  />
                  {registerForm.formState.errors.email && (
                    <p className="mt-2 text-xs text-red-400">{registerForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                    昵称 <span className="text-slate-600 normal-case">(可选)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="你的显示名称"
                    className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#ADFF00]/50 focus:ring-1 focus:ring-[#ADFF00]/20 transition-all"
                    {...registerForm.register('nickname')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                    密码
                  </label>
                  <input
                    type="password"
                    placeholder="至少 6 位字符"
                    className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#ADFF00]/50 focus:ring-1 focus:ring-[#ADFF00]/20 transition-all"
                    {...registerForm.register('password')}
                  />
                  {registerForm.formState.errors.password && (
                    <p className="mt-2 text-xs text-red-400">{registerForm.formState.errors.password.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                    确认密码
                  </label>
                  <input
                    type="password"
                    placeholder="再次输入密码"
                    className="w-full px-4 py-3.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#ADFF00]/50 focus:ring-1 focus:ring-[#ADFF00]/20 transition-all"
                    {...registerForm.register('confirmPassword')}
                  />
                  {registerForm.formState.errors.confirmPassword && (
                    <p className="mt-2 text-xs text-red-400">{registerForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-[#ADFF00] text-slate-950 rounded-xl font-bold text-sm hover:bg-[#bef264] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-lime-900/20 hover:shadow-lime-900/30 hover:-translate-y-0.5 active:translate-y-0 mt-2"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      创建中...
                    </span>
                  ) : (
                    '创建钱包'
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Footer Info */}
          <div className="px-6 pb-6">
            <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-[#ADFF00]/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-4 h-4 text-[#ADFF00]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {isLogin
                      ? '登录后即可开始你的 Meme 币操盘之旅，体验真实的 Dev 视角。'
                      : '注册后系统将自动为你生成一个专属的模拟钱包地址，用于游戏内的所有交易操作。'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
            ← 返回首页
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#ADFF00] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <AuthPageContent />
    </Suspense>
  )
}
