import { Eye, EyeOff, Lock } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { Input, type InputProps } from './ui/input'

export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type' | 'icon' | 'rightElement'>>(
  (props, ref) => {
    const [visible, setVisible] = useState(false)
    return (
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        icon={<Lock />}
        rightElement={
          <button
            type="button"
            aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
            onClick={() => setVisible((value) => !value)}
            className="text-gray-700 hover:text-gray-800"
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        }
        {...props}
      />
    )
  },
)
PasswordInput.displayName = 'PasswordInput'
