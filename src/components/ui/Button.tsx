import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl border border-transparent font-semibold uppercase tracking-[0.08em] transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-accent text-black shadow-glow hover:translate-y-[-1px] hover:bg-[#ff922b]':
              variant === 'primary',
            'border-white/25 bg-[#1a1a1a] text-white hover:border-accent/60 hover:text-accent':
              variant === 'secondary',
            'border-white/25 bg-transparent text-white hover:border-accent hover:text-accent':
              variant === 'ghost',
            'bg-danger text-white hover:bg-[#ff4d4d]': variant === 'danger',
          },
          {
            'px-4 py-2 text-xs': size === 'sm',
            'px-5 py-3 text-sm': size === 'md',
            'px-6 py-3.5 text-sm': size === 'lg',
          },
          className,
        )}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'

export default Button
