import logoUrl from '@/assets/logo.svg'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return <img src={logoUrl} alt="Financy" width={134} height={32} className={cn('h-6 w-auto', className)} />
}
