import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hint?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hint, ...props }, ref) => (
    <div className="space-y-1">
      <input
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-white/15 bg-[#1a1a1a] px-4 py-3 text-sm text-white placeholder:text-white/50 transition-all duration-200 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-60',
          className,
        )}
        {...props}
      />
      {hint ? <p className="text-xs text-white/70">{hint}</p> : null}
    </div>
  ),
)

Input.displayName = 'Input'

export default Input
