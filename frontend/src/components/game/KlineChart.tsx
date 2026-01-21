'use client'

import { useEffect, useRef } from 'react'
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time, ColorType } from 'lightweight-charts'
import type { PriceBar } from '@/types'

interface KlineChartProps {
  data: PriceBar[]
  className?: string
}

export function KlineChart({ data, className }: KlineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    chartRef.current = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#64748b',
        fontSize: 10,
        fontFamily: 'JetBrains Mono, Inter, sans-serif',
      },
      grid: {
        vertLines: { color: 'rgba(51, 65, 85, 0.2)' },
        horzLines: { color: 'rgba(51, 65, 85, 0.2)' },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: '#ADFF00',
          labelBackgroundColor: '#1e293b',
        },
        horzLine: {
          color: '#ADFF00',
          labelBackgroundColor: '#1e293b',
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(51, 65, 85, 0.3)',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
      localization: {
        priceFormatter: (price: number) => {
          if (price === 0) return '0'
          if (price < 0.0000001) return price.toExponential(2)
          if (price < 0.00001) return price.toFixed(10)
          if (price < 0.001) return price.toFixed(8)
          if (price < 1) return price.toFixed(6)
          return price.toFixed(4)
        },
      },
      timeScale: {
        borderColor: 'rgba(51, 65, 85, 0.3)',
        timeVisible: true,
        secondsVisible: true,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
      },
      handleScale: {
        mouseWheel: true,
        pinch: true,
      },
    })

    seriesRef.current = chartRef.current.addCandlestickSeries({
      upColor: '#ADFF00',
      downColor: '#f43f5e',
      borderUpColor: '#ADFF00',
      borderDownColor: '#f43f5e',
      wickUpColor: '#ADFF00',
      wickDownColor: '#f43f5e',
      priceFormat: {
        type: 'custom',
        formatter: (price: number) => {
          if (price === 0) return '0'
          if (price < 0.0000001) return price.toExponential(2)
          if (price < 0.00001) return price.toFixed(10)
          if (price < 0.001) return price.toFixed(8)
          if (price < 1) return price.toFixed(6)
          return price.toFixed(4)
        },
        minMove: 0.0000000001,
      },
    })

    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        })
      }
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      window.removeEventListener('resize', handleResize)
      if (chartRef.current) {
        chartRef.current.remove()
        chartRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!seriesRef.current || data.length === 0) return

    const chartData: CandlestickData<Time>[] = data.map((bar) => ({
      time: bar.time as Time,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }))

    seriesRef.current.setData(chartData)

    if (chartRef.current) {
      chartRef.current.timeScale().fitContent()
    }
  }, [data])

  return (
    <div ref={containerRef} className={`w-full h-full min-h-[300px] ${className || ''}`} />
  )
}
