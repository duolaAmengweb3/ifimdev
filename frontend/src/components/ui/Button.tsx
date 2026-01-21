import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    const variants = {
      primary: 'btn-primary text-black font-black uppercase tracking-widest',
      secondary: 'btn-secondary text-white font-black uppercase tracking-widest',
      danger: 'bg-danger/20 border border-danger/30 text-danger hover:bg-danger hover:text-white',
      success: 'bg-primary-400/20 border border-primary-400/30 text-primary-400 hover:bg-primary-400 hover:text-black',
      ghost: 'bg-transparent text-white/40 hover:text-white hover:bg-white/5',
    }

    const sizes = {
      sm: 'px-4 py-2 text-xs rounded-full',
      md: 'px-6 py-3 text-[10px] rounded-full',
      lg: 'px-10 py-5 text-xs rounded-full',
    }

    return (
      <button
        ref={ref}
        className={cn(
          'btn font-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {children}
        </span>
        {variant === 'primary' && (
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'
