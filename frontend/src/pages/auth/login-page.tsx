import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, UserRoundPlus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { PasswordInput } from '@/components/password-input'
import { Button, buttonVariants } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/auth-context'
import { getErrorMessage } from '@/lib/apollo'
import { AuthLayout, Divider } from './auth-layout'

const loginSchema = z.object({
  email: z.email('Informe um e-mail válido'),
  password: z.string().min(1, 'Informe sua senha'),
  remember: z.boolean(),
})

type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
  const { signIn } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  })

  async function onSubmit(data: LoginForm) {
    try {
      await signIn(data)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AuthLayout title="Fazer login" subtitle="Entre na sua conta para continuar">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="E-mail" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="mail@exemplo.com"
            icon={<Mail />}
            invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Field label="Senha" htmlFor="password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" className="size-4 accent-brand-base" {...register('remember')} />
            Lembrar-me
          </label>
          <button
            type="button"
            className="text-sm font-medium text-brand-base hover:underline"
            onClick={() => toast.info('Recuperação de senha ainda não está disponível')}
          >
            Recuperar senha
          </button>
        </div>

        <Button type="submit" className="mt-2" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </Button>

        <Divider />

        <p className="text-center text-sm text-gray-600">Ainda não tem uma conta?</p>
        <Link to="/cadastro" className={buttonVariants({ variant: 'outline' })}>
          <UserRoundPlus />
          Criar conta
        </Link>
      </form>
    </AuthLayout>
  )
}
