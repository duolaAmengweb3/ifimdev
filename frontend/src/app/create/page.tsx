'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { MC_TIERS, NARRATIVES } from '@/lib/constants'
import { useAuthStore } from '@/stores/authStore'

const createTokenSchema = z.object({
  tokenName: z.string().min(1, '请输入代币名称'),
  ticker: z.string().min(1, '请输入代币符号').max(10, '符号最长10个字符'),
  narrative: z.array(z.string()).min(1, '请至少选择一个题材'),
  initialMcTier: z.string().min(1, '请选择初始市值'),
})

type CreateTokenForm = z.infer<typeof createTokenSchema>

export default function CreateTokenPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [selectedNarratives, setSelectedNarratives] = useState<string[]>([])
  const [selectedTier, setSelectedTier] = useState('micro')

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateTokenForm>({
    resolver: zodResolver(createTokenSchema),
    defaultValues: {
      narrative: [],
      initialMcTier: 'micro',
    },
  })

  const toggleNarrative = (id: string) => {
    const newNarratives = selectedNarratives.includes(id)
      ? selectedNarratives.filter((n) => n !== id)
      : [...selectedNarratives, id].slice(0, 3)
    setSelectedNarratives(newNarratives)
    setValue('narrative', newNarratives)
  }

  const selectTier = (id: string) => {
    setSelectedTier(id)
    setValue('initialMcTier', id)
  }

  const onSubmit = (data: CreateTokenForm) => {
    if (!isAuthenticated) {
      sessionStorage.setItem('pendingToken', JSON.stringify(data))
      router.push('/auth?redirect=/create')
      return
    }

    const params = new URLSearchParams({
      tokenName: data.tokenName,
      ticker: data.ticker,
      narrative: data.narrative.join(','),
      initialMcTier: data.initialMcTier,
    })
    router.push(`/config?${params.toString()}`)
  }

  return (
    <div className="max-w-3xl mx-auto pt-6 sm:pt-10 pb-12 sm:pb-20 px-3 sm:px-4">

      {/* Page Header */}
      <div className="mb-8 sm:mb-12 text-center">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-full bg-[#ADFF00]/10 border border-[#ADFF00]/20 mb-3 sm:mb-4">
          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#ADFF00] shadow-[0_0_8px_#ADFF00]" />
          <span className="text-[8px] sm:text-[10px] font-bold text-[#ADFF00] tracking-widest uppercase">Token Factory</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white italic tracking-tight mb-2 sm:mb-3">
          INITIALIZE <span className="text-[#ADFF00]">DEV LOGIC</span>
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm font-medium px-4">配置你的 Meme 代币核心参数，准备开启模拟市场</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-10">

        {/* Section 1: Basic Info */}
        <section className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2 sm:gap-3 px-1 sm:px-2">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-800 flex items-center justify-center text-[10px] sm:text-xs font-bold text-slate-400 border border-slate-700">01</div>
            <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight italic">基础信息 / <span className="text-slate-500 font-medium not-italic text-[10px] sm:text-sm uppercase">Basic Details</span></h2>
          </div>

          <Card className="bg-[#1e293b]/50 border-slate-700/50 backdrop-blur-sm shadow-2xl">
            <CardContent className="p-4 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <Input
                label="代币名称 / Token Name"
                placeholder="例如: Pepe Killer"
                error={errors.tokenName?.message}
                className="bg-slate-900/50 border-slate-700 focus:border-[#ADFF00]"
                {...register('tokenName')}
              />
              <Input
                label="代币符号 / Ticker"
                placeholder="例如: PEPEK"
                error={errors.ticker?.message}
                className="bg-slate-900/50 border-slate-700 focus:border-[#ADFF00]"
                {...register('ticker')}
              />
            </CardContent>
          </Card>
        </section>

        {/* Section 2: Narrative */}
        <section className="space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 px-1 sm:px-2">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-800 flex items-center justify-center text-[10px] sm:text-xs font-bold text-slate-400 border border-slate-700">02</div>
            <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight italic">叙事题材 / <span className="text-slate-500 font-medium not-italic text-[10px] sm:text-sm uppercase">Narrative</span></h2>
            <span className="ml-auto text-[8px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-800/50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">最多3个</span>
          </div>

          <Card className="bg-[#1e293b]/50 border-slate-700/50 backdrop-blur-sm">
            <CardContent className="p-4 sm:p-8">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
                {NARRATIVES.map((n) => {
                  const isSelected = selectedNarratives.includes(n.id)
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => toggleNarrative(n.id)}
                      className={`group relative p-2.5 sm:p-4 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold transition-all border ${isSelected
                          ? 'bg-[#ADFF00] text-slate-950 border-[#ADFF00] shadow-[0_0_20px_rgba(173,255,0,0.2)]'
                          : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                    >
                      {n.label}
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full flex items-center justify-center border-2 border-[#ADFF00]">
                          <svg className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
              {errors.narrative && (
                <p className="text-[10px] sm:text-xs font-bold text-red-400 mt-3 sm:mt-4 px-1 sm:px-2 uppercase tracking-wide">⚠️ {errors.narrative.message}</p>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Section 3: MCQ */}
        <section className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2 sm:gap-3 px-1 sm:px-2">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-800 flex items-center justify-center text-[10px] sm:text-xs font-bold text-slate-400 border border-slate-700">03</div>
            <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight italic">初始市值 / <span className="text-slate-500 font-medium not-italic text-[10px] sm:text-sm uppercase">Market Cap</span></h2>
          </div>

          <Card className="bg-[#1e293b]/50 border-slate-700/50 backdrop-blur-sm">
            <CardContent className="p-4 sm:p-8">
              <div className="grid grid-cols-2 gap-2 sm:gap-4">
                {MC_TIERS.map((tier) => {
                  const isSelected = selectedTier === tier.id
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => selectTier(tier.id)}
                      className={`group p-3 sm:p-5 rounded-xl sm:rounded-2xl text-left transition-all border-2 ${isSelected
                          ? 'bg-[#ADFF00]/5 border-[#ADFF00] shadow-[0_0_30px_rgba(173,255,0,0.1)]'
                          : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                        }`}
                    >
                      <div className="flex justify-between items-start mb-1 sm:mb-2">
                        <div className={`text-[10px] sm:text-sm font-black uppercase tracking-tight ${isSelected ? 'text-[#ADFF00]' : 'text-slate-300'}`}>
                          {tier.label}
                        </div>
                        <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-[#ADFF00] bg-[#ADFF00]' : 'border-slate-700'}`}>
                          {isSelected && <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-slate-950 rounded-full" />}
                        </div>
                      </div>
                      <div className="text-[8px] sm:text-[10px] font-bold text-slate-500 tracking-wider sm:tracking-widest uppercase mb-0.5 sm:mb-1">Launch Value</div>
                      <div className={`text-xs sm:text-lg font-mono font-bold ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                        ${tier.minMc.toLocaleString()} <span className="text-slate-600 text-[10px] sm:text-xs">~</span> ${tier.maxMc.toLocaleString()}
                      </div>
                    </button>
                  )
                })}
              </div>
              {errors.initialMcTier && (
                <p className="text-[10px] sm:text-xs font-bold text-red-400 mt-3 sm:mt-4 px-1 sm:px-2 uppercase tracking-wide">⚠️ {errors.initialMcTier.message}</p>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 sm:pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="px-6 sm:px-10 py-3 sm:py-4 h-auto border border-slate-700 hover:bg-slate-800 text-slate-400 font-bold uppercase tracking-wider sm:tracking-widest italic text-xs sm:text-sm"
          >
            返回上级
          </Button>
          <button
            type="submit"
            className="flex-1 px-6 sm:px-10 py-3 sm:py-4 bg-[#ADFF00] text-slate-950 font-black rounded-lg sm:rounded-xl hover:bg-white hover:scale-[1.02] transition-all shadow-[0_10px_40px_-10px_rgba(173,255,0,0.3)] text-xs sm:text-sm tracking-wider sm:tracking-widest uppercase italic"
          >
            {isAuthenticated ? '下一步：配置发射参数' : '连接钱包并继续'}
          </button>
        </div>

      </form>
    </div>
  )
}
