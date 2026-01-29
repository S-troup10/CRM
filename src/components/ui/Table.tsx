import { cn } from '../../lib/utils'

export const Table = ({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) => (
  <table className={cn('w-full border-separate border-spacing-y-2', className)} {...props} />
)

export const THead = ({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={cn('text-left text-xs uppercase tracking-[0.18em] text-muted', className)} {...props} />
)

export const TRow = ({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={cn('bg-panel2/40', className)} {...props} />
)

export const TCell = ({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn('px-4 py-3 text-sm text-white', className)} {...props} />
)

export const THeadCell = ({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn('px-4 py-3 text-xs font-semibold', className)} {...props} />
)
