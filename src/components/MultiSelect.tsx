import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'

interface MultiSelectOption {
  id: string
  name: string
}

interface MultiSelectProps {
  options: MultiSelectOption[]
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
}

const MultiSelect = ({ options, value, onChange, placeholder }: MultiSelectProps) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const filtered = options.filter((opt) =>
    opt.name.toLowerCase().includes(query.toLowerCase()),
  )

  const toggle = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter((item) => item !== id))
    } else {
      onChange([...value, id])
    }
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-[#1a1a1a] px-4 py-3 text-left text-sm text-white transition-all duration-200 hover:border-white/30"
      >
        <span className={cn(value.length ? 'text-white' : 'text-white/60')}>
          {value.length
            ? `${value.length} selected`
            : placeholder ?? 'Select options'}
        </span>
        <span className="text-xs text-white/60">▾</span>
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-xl border border-white/15 bg-[#1a1a1a] shadow-panel">
          <div className="border-b border-white/10 px-3 py-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
              placeholder="Filter..."
            />
          </div>
          <div className="max-h-56 overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <p className="px-2 py-2 text-xs text-white/60">No matches</p>
            ) : null}
            {filtered.map((opt) => (
              <label
                key={opt.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-white hover:bg-white/10"
              >
                <input
                  type="checkbox"
                  checked={value.includes(opt.id)}
                  onChange={() => toggle(opt.id)}
                  className="h-4 w-4 rounded border-white/30 bg-transparent"
                />
                <span>{opt.name}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}
      {value.length ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {value.map((id) => {
            const option = options.find((opt) => opt.id === id)
            return (
              <span
                key={id}
                className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs text-white/70"
              >
                {option?.name ?? 'Unknown'}
              </span>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export default MultiSelect
