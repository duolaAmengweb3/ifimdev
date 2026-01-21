'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export function BannerCarousel() {
    const [currentSlide, setCurrentSlide] = useState(0)

    const slides = [
        {
            id: 1,
            title: "IF I'M",
            highlight: "DEV",
            description: "假如你是 Dev，你能割多少？🐀 在这个模拟器里体验当庄家的快感，零成本学习如何不被割。",
            bg: "from-green-900 to-[#0B1120]",
            accent: "#ADFF00",
            pill: "Simulation Mode",
            buttons: [
                { text: "开始操盘", link: "/create", primary: true },
                { text: "围观大神", link: "/", primary: false }
            ]
        },
        {
            id: 2,
            title: "PRACTICE",
            highlight: "割韭菜",
            description: "模拟老鼠仓、拉盘砸盘、假装巨鲸... 在这里你想怎么玩就怎么玩，反正是假钱 💸",
            bg: "from-blue-900 to-[#0B1120]",
            accent: "#38bdf8",
            pill: "100% 模拟盘",
            buttons: [
                { text: "创建代币", link: "/create", primary: true },
                { text: "学习套路", link: "/", primary: false }
            ]
        },
        {
            id: 3,
            title: "COMPETE",
            highlight: "比比谁更狠",
            description: "看看谁才是真正的镰刀之王 👑 围观别人操盘，学习各种骚操作，然后超越他们！",
            bg: "from-purple-900 to-[#0B1120]",
            accent: "#d946ef",
            pill: "Leaderboard Soon",
            buttons: [
                { text: "查看榜单", link: "/", primary: true },
                { text: "我要上榜", link: "/create", primary: false }
            ]
        }
    ]

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length)
        }, 5000)
        return () => clearInterval(timer)
    }, [slides.length])

    return (
        <div className="col-span-1 lg:col-span-2 relative h-48 sm:h-56 lg:h-64 rounded-2xl sm:rounded-3xl overflow-hidden group border border-white/5">
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                >
                    {/* Backgrounds */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.bg}`} />
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay" />

                    {/* Content */}
                    <div className="relative z-10 p-4 sm:p-6 lg:p-10 flex flex-col justify-center h-full">
                        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border w-fit mb-2 sm:mb-4 backdrop-blur-sm"
                            style={{ backgroundColor: `${slide.accent}20`, borderColor: `${slide.accent}40` }}>
                            <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full animate-pulse" style={{ backgroundColor: slide.accent }} />
                            <span className="text-[8px] sm:text-[10px] font-bold tracking-wider uppercase" style={{ color: slide.accent }}>
                                {slide.pill}
                            </span>
                        </div>

                        <h1 className="text-xl sm:text-2xl lg:text-4xl font-black text-white font-display mb-1 sm:mb-2 italic tracking-tight">
                            {slide.title} <span style={{ color: slide.accent }}>{slide.highlight}</span>
                        </h1>

                        <p className="text-slate-300 font-medium max-w-md mb-3 sm:mb-6 text-xs sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-none">
                            {slide.description}
                        </p>

                        <div className="flex gap-2 sm:gap-4">
                            {slide.buttons.map((btn, i) => (
                                <Link key={i} href={btn.link}>
                                    <button
                                        className="px-3 sm:px-4 lg:px-6 py-1.5 sm:py-2 lg:py-3 font-black rounded-lg sm:rounded-xl hover:scale-105 transition-all shadow-lg text-[10px] sm:text-xs tracking-wider sm:tracking-widest uppercase"
                                        style={{
                                            backgroundColor: btn.primary ? slide.accent : 'rgba(255,255,255,0.05)',
                                            color: btn.primary ? '#000' : '#fff',
                                            border: btn.primary ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                            boxShadow: btn.primary ? `0 10px 20px -10px ${slide.accent}40` : 'none'
                                        }}
                                    >
                                        {btn.text}
                                    </button>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Decorative sheen */}
                    <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-white/5 to-transparent pointer-events-none" />
                </div>
            ))}

            {/* Indicators */}
            <div className="absolute bottom-3 sm:bottom-6 right-3 sm:right-6 z-20 flex gap-1.5 sm:gap-2">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentSlide(i)}
                        className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all ${i === currentSlide ? 'bg-white w-4 sm:w-6' : 'bg-white/30 hover:bg-white/50'
                            }`}
                    />
                ))}
            </div>
        </div>
    )
}
