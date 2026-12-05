import { zodResolver } from '@hookform/resolvers/zod'
import { LogIn, Mail, UserRound } from 'lucide-react'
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

const signupSchema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome'),
  email: z.email('Informe um e-mail válido'),
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
})

type SignupForm = z.infer<typeof signupSchema>

export function SignupPage() {
  const { signUp } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  async function onSubmit(data: SignupForm) {
    try {
      await signUp(data)
      toast.success('Conta criada com sucesso!')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Comece a controlar suas finanças ainda hoje">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Nome completo" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Seu nome completo"
            icon={<UserRound />}
            invalid={!!errors.name}
            {...register('name')}
          />
        </Field>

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

        <Field
          label="Senha"
          htmlFor="password"
          error={errors.password?.message}
          hint="A senha deve ter no mínimo 8 caracteres"
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Digite sua senha"
            invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Button type="submit" className="mt-2" disabled={isSubmitting}>
          {isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
        </Button>

        <Divider />

        <p className="text-center text-sm text-gray-600">Já tem uma conta?</p>
        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
          <LogIn />
          Fazer login
        </Link>
      </form>
    </AuthLayout>
  )
}
