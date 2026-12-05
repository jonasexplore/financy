import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-brand-base', className)}>
      <svg viewBox="0 0 32 32" fill="none" className="size-6" aria-hidden>
        <circle cx="11" cy="16" r="7" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="21" cy="16" r="7" stroke="var(--color-brand-dark)" strokeWidth="3.5" />
      </svg>
      <span className="text-xl font-extrabold tracking-wide italic">FINANCY</span>
    </span>
  )
}
