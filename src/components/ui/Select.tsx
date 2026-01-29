import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hint?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hint, children, ...props }, ref) => (
    <div className="space-y-1">
      <select
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-white/15 bg-[#1a1a1a] px-4 py-3 text-sm text-white transition-all duration-200 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {hint ? <p className="text-xs text-white/70">{hint}</p> : null}
    </div>
  ),
)

Select.displayName = 'Select'

export default Select
