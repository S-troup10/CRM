import { cn } from '../../lib/utils'

const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'relative overflow-hidden rounded-2xl border border-white/20 bg-[#141414] p-5 shadow-panel transition-all duration-200 ease-out',
      className,
    )}
    {...props}
  />
)

export default Card
