import { cn, getInitials } from '@/lib/utils'

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-full bg-gray-300 text-sm font-medium text-gray-800',
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
