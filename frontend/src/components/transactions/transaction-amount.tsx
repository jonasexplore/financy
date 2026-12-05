import { cn, formatCurrency } from '@/lib/utils'
import type { TransactionType } from '@/types'

export function formatSignedAmount(amount: number, type: TransactionType) {
  return `${type === 'income' ? '+' : '-'} ${formatCurrency(amount)}`
}

export function TransactionAmount({
  amount,
  type,
  className,
}: {
  amount: number
  type: TransactionType
  className?: string
}) {
  return (
    <span className={cn('text-sm font-semibold whitespace-nowrap text-gray-800', className)}>
      {formatSignedAmount(amount, type)}
    </span>
  )
}
