import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // High-end "Terminal" Palette
        primary: {
          50: '#F2FFE5',
          100: '#E2FFC2',
          200: '#C9FF85',
          300: '#ADFF47',
          400: '#95E61E', // Base Neon Lime
          500: '#7ACC00',
          600: '#5C9900',
          700: '#3D6600',
          800: '#1F3300',
          900: '#0F1A00',
          DEFAULT: '#ADFF00', // The Hero Color
        },
        dark: {
          50: '#E6E6E6',
          100: '#B0B0B0',
          200: '#808080',
          300: '#4D4D4D',
          400: '#262626',
          500: '#171717',
          600: '#0F0F0F',
          700: '#0A0A0A',
          800: '#050505', // Deep Black
          900: '#000000', // Absolute Black
          950: '#000000',
        },
        surface: {
          50: '#ffffff0d', // 5% white
          100: '#ffffff1a', // 10% white
          200: '#ffffff33', // 20% white
          300: '#00000066', // 40% black
          400: '#00000099', // 60% black
          500: '#000000cc', // 80% black
        },
        accent: {
          purple: '#D946EF',
          blue: '#3B82F6',
          orange: '#F97316',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '24px',
        '3xl': '32px',
        'full': '9999px',
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
        'radial-fade': 'radial-gradient(circle at center, rgba(173, 255, 0, 0.15) 0%, transparent 70%)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 2s linear infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      }
    },
  },
  plugins: [],
}

export default config
