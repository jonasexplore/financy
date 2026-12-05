import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'outline' | 'link'
type Size = 'md' | 'sm' | 'icon'

const variants: Record<Variant, string> = {
  primary: 'bg-brand-base text-white hover:bg-brand-dark disabled:opacity-60',
  outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-60',
  link: 'text-brand-base hover:underline',
}

const sizes: Record<Size, string> = {
  md: 'h-12 px-4 text-base rounded-lg',
  sm: 'h-9 px-3 text-sm rounded-lg',
  icon: 'size-8 rounded-lg',
}

export function buttonVariants({ variant = 'primary', size = 'md' }: { variant?: Variant; size?: Size } = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base/40 disabled:cursor-not-allowed [&_svg]:size-4 [&_svg]:shrink-0',
    variants[variant],
    variant !== 'link' && sizes[size],
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
)
Button.displayName = 'Button'
