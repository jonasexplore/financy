import { useMutation } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut, Mail, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Avatar } from '@/components/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/auth-context'
import { UPDATE_PROFILE_MUTATION } from '@/graphql/auth'
import { getErrorMessage } from '@/lib/apollo'
import type { User } from '@/types'

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome'),
})

type ProfileForm = z.infer<typeof profileSchema>

export function ProfilePage() {
  const { user, signOut, updateUser } = useAuth()
  const navigate = useNavigate()
  const [updateProfile] = useMutation<{ updateProfile: User }>(UPDATE_PROFILE_MUTATION)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '' },
  })

  useEffect(() => {
    reset({ name: user?.name ?? '' })
  }, [user?.name, reset])

  async function onSubmit(data: ProfileForm) {
    try {
      const result = await updateProfile({ variables: { data } })
      if (result.data) updateUser(result.data.updateProfile)
      toast.success('Perfil atualizado!')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function handleSignOut() {
    navigate('/', { replace: true })
    await signOut()
  }

  if (!user) return null

  return (
    <Card className="mx-auto w-full max-w-md p-8">
      <div className="flex flex-col items-center text-center">
        <Avatar name={user.name} className="size-16 text-2xl" />
        <h1 className="mt-6 text-xl font-semibold text-gray-800">{user.name}</h1>
        <p className="mt-0.5 text-base text-gray-500">{user.email}</p>
      </div>

      <hr className="my-8 border-gray-200" />

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Nome completo" htmlFor="name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" icon={<UserRound />} invalid={!!errors.name} {...register('name')} />
        </Field>

        <Field label="E-mail" htmlFor="email" hint="O e-mail não pode ser alterado">
          <Input id="email" type="email" icon={<Mail />} value={user.email} disabled readOnly />
        </Field>

        <Button type="submit" className="mt-4" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
        </Button>

        <Button variant="outline" onClick={handleSignOut}>
          <LogOut className="text-danger" />
          Sair da conta
        </Button>
      </form>
    </Card>
  )
}
