import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode
  prefix?: string
  rightElement?: ReactNode
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, prefix, rightElement, invalid, disabled, ...props }, ref) => (
    <div
      className={cn(
        'flex h-12 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 text-gray-800 transition-colors focus-within:border-brand-base [&_svg]:size-4 [&_svg]:shrink-0',
        icon && 'text-gray-400 focus-within:text-brand-base',
        invalid && 'border-danger focus-within:border-danger',
        disabled && 'bg-gray-100 text-gray-400',
        className,
      )}
    >
      {icon}
      {prefix && <span className="text-gray-800">{prefix}</span>}
      <input
        ref={ref}
        disabled={disabled}
        className="h-full w-full min-w-0 bg-transparent text-base text-gray-800 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500"
        {...props}
      />
      {rightElement}
    </div>
  ),
)
Input.displayName = 'Input'
