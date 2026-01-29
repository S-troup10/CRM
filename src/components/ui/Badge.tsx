import { cn } from '../../lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'success' | 'danger' | 'accent'
}

const Badge = ({ className, tone = 'neutral', ...props }: BadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em]',
        {
          'border-white/25 bg-white/5 text-white/80': tone === 'neutral',
          'border-success/30 bg-success/10 text-success': tone === 'success',
          'border-danger/30 bg-danger/10 text-danger': tone === 'danger',
          'border-accent/50 bg-accent/15 text-accent': tone === 'accent',
        },
        className,
      )}
      {...props}
    />
  )
}

export default Badge
