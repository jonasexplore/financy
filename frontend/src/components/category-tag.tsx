import { getCategoryColor } from '@/lib/category-styles'
import { cn } from '@/lib/utils'

interface CategoryTagProps {
  category?: { title: string; color: string } | null
  className?: string
}

export function CategoryTag({ category, className }: CategoryTagProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 max-w-full items-center truncate rounded-full px-3 text-sm font-medium',
        getCategoryColor(category?.color).tag,
        className,
      )}
    >
      {category?.title ?? 'Sem categoria'}
    </span>
  )
}
