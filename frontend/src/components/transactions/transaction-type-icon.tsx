import { CircleArrowDown, CircleArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TransactionType } from '@/types'

export function TransactionTypeIcon({ type, className }: { type: TransactionType; className?: string }) {
  return type === 'income' ? (
    <CircleArrowUp className={cn('size-4 text-success', className)} />
  ) : (
    <CircleArrowDown className={cn('size-4 text-danger', className)} />
  )
}
