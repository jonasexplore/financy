import { useMutation } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CREATE_CATEGORY_MUTATION, UPDATE_CATEGORY_MUTATION } from '@/graphql/categories'
import { getErrorMessage } from '@/lib/apollo'
import {
  CATEGORY_COLOR_KEYS,
  CATEGORY_COLORS,
  CATEGORY_ICON_KEYS,
  CATEGORY_ICON_LABELS,
  CATEGORY_ICONS,
} from '@/lib/category-styles'
import { useRefetchActive } from '@/lib/use-refetch-active'
import { cn } from '@/lib/utils'
import type { Category } from '@/types'

const categorySchema = z.object({
  title: z.string().trim().min(1, 'Informe o título'),
  description: z.string().trim(),
  icon: z.string().min(1, 'Selecione um ícone'),
  color: z.string().min(1, 'Selecione uma cor'),
})

type CategoryForm = z.infer<typeof categorySchema>

interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Quando informado, o formulário edita a categoria */
  category?: Category | null
}

function getDefaultValues(category?: Category | null): CategoryForm {
  return {
    title: category?.title ?? '',
    description: category?.description ?? '',
    icon: category?.icon ?? CATEGORY_ICON_KEYS[0],
    color: category?.color ?? CATEGORY_COLOR_KEYS[0],
  }
}

const COLOR_LABELS: Record<string, string> = {
  green: 'Verde',
  blue: 'Azul',
  purple: 'Roxo',
  pink: 'Rosa',
  red: 'Vermelho',
  orange: 'Laranja',
  yellow: 'Amarelo',
}

export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  const isEditing = !!category
  const refetchActive = useRefetchActive()
  const [createCategory] = useMutation(CREATE_CATEGORY_MUTATION)
  const [updateCategory] = useMutation(UPDATE_CATEGORY_MUTATION)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: getDefaultValues(category),
  })

  useEffect(() => {
    if (open) reset(getDefaultValues(category))
  }, [open, category, reset])

  async function onSubmit(data: CategoryForm) {
    const input = { ...data, description: data.description || null }
    try {
      if (category) {
        await updateCategory({ variables: { id: category.id, data: input } })
        toast.success('Categoria atualizada!')
      } else {
        await createCategory({ variables: { data: input } })
        toast.success('Categoria criada!')
      }
      await refetchActive()
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? 'Editar categoria' : 'Nova categoria'}
      description="Organize suas transações com categorias"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Título" htmlFor="title" error={errors.title?.message}>
          <Input id="title" placeholder="Ex. Alimentação" invalid={!!errors.title} {...register('title')} />
        </Field>

        <Field label="Descrição" htmlFor="description" hint="Opcional">
          <Input id="description" placeholder="Descrição da categoria" {...register('description')} />
        </Field>

        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <Label id="icon-label">Ícone</Label>
              <div role="radiogroup" aria-labelledby="icon-label" className="grid grid-cols-8 gap-2">
                {CATEGORY_ICON_KEYS.map((key) => {
                  const Icon = CATEGORY_ICONS[key]
                  const active = field.value === key
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={CATEGORY_ICON_LABELS[key] ?? key}
                      title={CATEGORY_ICON_LABELS[key]}
                      onClick={() => field.onChange(key)}
                      className={cn(
                        'flex aspect-square items-center justify-center rounded-lg border transition-colors',
                        active
                          ? 'border-brand-base bg-gray-100 text-gray-800'
                          : 'border-gray-300 text-gray-500 hover:bg-gray-100',
                      )}
                    >
                      <Icon className="size-5" />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        />

        <Controller
          control={control}
          name="color"
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <Label id="color-label">Cor</Label>
              <div role="radiogroup" aria-labelledby="color-label" className="grid grid-cols-7 gap-2">
                {CATEGORY_COLOR_KEYS.map((key) => {
                  const active = field.value === key
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={COLOR_LABELS[key] ?? key}
                      onClick={() => field.onChange(key)}
                      className={cn(
                        'rounded-lg border p-1 transition-colors',
                        active ? 'border-brand-base bg-gray-100' : 'border-gray-300 hover:bg-gray-100',
                      )}
                    >
                      <span className={cn('block h-5 rounded', CATEGORY_COLORS[key].swatch)} />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        />

        <Button type="submit" className="mt-2" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar'}
        </Button>
      </form>
    </Dialog>
  )
}
