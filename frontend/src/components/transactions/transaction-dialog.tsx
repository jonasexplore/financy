import { useMutation, useQuery } from '@apollo/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { CATEGORIES_QUERY } from '@/graphql/categories'
import { CREATE_TRANSACTION_MUTATION, UPDATE_TRANSACTION_MUTATION } from '@/graphql/transactions'
import { getErrorMessage } from '@/lib/apollo'
import { formatCurrencyInput, parseCurrencyInput } from '@/lib/currency-input'
import { useRefetchActive } from '@/lib/use-refetch-active'
import { cn, toDateInputValue } from '@/lib/utils'
import type { Category, Transaction, TransactionType } from '@/types'
import { TransactionTypeIcon } from './transaction-type-icon'

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  description: z.string().trim().min(1, 'Informe a descrição'),
  date: z.string().min(1, 'Selecione a data'),
  amount: z.number().positive('Informe um valor maior que zero'),
  categoryId: z.string().min(1, 'Selecione uma categoria'),
})

type TransactionForm = z.infer<typeof transactionSchema>

interface TransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Quando informado, o formulário edita a transação */
  transaction?: Transaction | null
}

function getDefaultValues(transaction?: Transaction | null): TransactionForm {
  return {
    type: transaction?.type ?? 'expense',
    description: transaction?.description ?? '',
    date: transaction ? toDateInputValue(transaction.date) : '',
    amount: transaction?.amount ?? 0,
    categoryId: transaction?.categoryId ?? '',
  }
}

const TYPE_OPTIONS: { value: TransactionType; label: string; activeClass: string }[] = [
  { value: 'expense', label: 'Despesa', activeClass: 'border-danger' },
  { value: 'income', label: 'Receita', activeClass: 'border-success' },
]

export function TransactionDialog({ open, onOpenChange, transaction }: TransactionDialogProps) {
  const isEditing = !!transaction
  const refetchActive = useRefetchActive()
  const { data: categoriesData } = useQuery<{ categories: Category[] }>(CATEGORIES_QUERY, { skip: !open })
  const [createTransaction] = useMutation(CREATE_TRANSACTION_MUTATION)
  const [updateTransaction] = useMutation(UPDATE_TRANSACTION_MUTATION)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: getDefaultValues(transaction),
  })

  useEffect(() => {
    if (open) reset(getDefaultValues(transaction))
  }, [open, transaction, reset])

  async function onSubmit(data: TransactionForm) {
    try {
      if (transaction) {
        await updateTransaction({ variables: { id: transaction.id, data } })
        toast.success('Transação atualizada!')
      } else {
        await createTransaction({ variables: { data } })
        toast.success('Transação criada!')
      }
      await refetchActive()
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const categoryOptions = (categoriesData?.categories ?? []).map((category) => ({
    value: category.id,
    label: category.title,
  }))

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? 'Editar transação' : 'Nova transação'}
      description={isEditing ? 'Altere os dados da sua despesa ou receita' : 'Registre sua despesa ou receita'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <div role="radiogroup" aria-label="Tipo" className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 p-2">
              {TYPE_OPTIONS.map((option) => {
                const active = field.value === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => field.onChange(option.value)}
                    className={cn(
                      'flex h-12 items-center justify-center gap-2 rounded-lg border text-base transition-colors',
                      active ? cn('bg-white font-medium text-gray-800', option.activeClass) : 'border-transparent text-gray-600 hover:bg-gray-100',
                    )}
                  >
                    <TransactionTypeIcon type={option.value} className={cn(!active && 'text-gray-400')} />
                    {option.label}
                  </button>
                )
              })}
            </div>
          )}
        />

        <Field label="Descrição" htmlFor="description" error={errors.description?.message}>
          <Input
            id="description"
            placeholder="Ex. Almoço no restaurante"
            invalid={!!errors.description}
            {...register('description')}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Data" htmlFor="date" error={errors.date?.message}>
            <Input id="date" type="date" invalid={!!errors.date} {...register('date')} />
          </Field>

          <Field label="Valor" htmlFor="amount" error={errors.amount?.message}>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <Input
                  id="amount"
                  inputMode="numeric"
                  prefix="R$"
                  invalid={!!errors.amount}
                  value={formatCurrencyInput(field.value)}
                  onChange={(event) => field.onChange(parseCurrencyInput(event.target.value))}
                  onBlur={field.onBlur}
                  ref={field.ref}
                />
              )}
            />
          </Field>
        </div>

        <Field label="Categoria" htmlFor="categoryId" error={errors.categoryId?.message}>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select
                id="categoryId"
                value={field.value}
                onValueChange={field.onChange}
                options={categoryOptions}
                placeholder={categoryOptions.length ? 'Selecione' : 'Crie uma categoria primeiro'}
                invalid={!!errors.categoryId}
              />
            )}
          />
        </Field>

        <Button type="submit" className="mt-2" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar'}
        </Button>
      </form>
    </Dialog>
  )
}
