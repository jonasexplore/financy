import { getCategoryColor, getCategoryIcon } from '@/lib/category-styles'
import { cn } from '@/lib/utils'

interface CategoryIconProps {
  category?: { icon: string; color: string } | null
  className?: string
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const Icon = getCategoryIcon(category?.icon)
  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-lg',
        getCategoryColor(category?.color).iconBox,
        className,
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}
