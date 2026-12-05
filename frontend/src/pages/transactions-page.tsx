import { useMutation, useQuery } from '@apollo/client'
import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CategoryIcon } from '@/components/category-icon'
import { CategoryTag } from '@/components/category-tag'
import { PageHeader } from '@/components/layout/app-layout'
import { TransactionAmount } from '@/components/transactions/transaction-amount'
import { TransactionDialog } from '@/components/transactions/transaction-dialog'
import { TransactionTypeIcon } from '@/components/transactions/transaction-type-icon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Pagination } from '@/components/ui/pagination'
import { RowActions } from '@/components/ui/row-actions'
import { Select } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { CATEGORIES_QUERY } from '@/graphql/categories'
import { DELETE_TRANSACTION_MUTATION, TRANSACTIONS_QUERY } from '@/graphql/transactions'
import { getErrorMessage } from '@/lib/apollo'
import { useDebouncedValue } from '@/lib/use-debounced-value'
import { useRefetchActive } from '@/lib/use-refetch-active'
import { cn, formatDate } from '@/lib/utils'
import type { Category, Transaction, TransactionPage } from '@/types'

const PER_PAGE = 10
const ALL = 'all'

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

function getPeriodOptions() {
  const now = new Date()
  const options = [{ value: ALL, label: 'Todos os períodos' }]
  for (let offset = 0; offset < 24; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    options.push({
      value: `${date.getFullYear()}-${date.getMonth() + 1}`,
      label: `${MONTHS[date.getMonth()]} / ${date.getFullYear()}`,
    })
  }
  return options
}

const TYPE_OPTIONS = [
  { value: ALL, label: 'Todos' },
  { value: 'income', label: 'Entrada' },
  { value: 'expense', label: 'Saída' },
]

export function TransactionsPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState(ALL)
  const [categoryId, setCategoryId] = useState(ALL)
  const [period, setPeriod] = useState(ALL)
  const [page, setPage] = useState(1)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState<Transaction | null>(null)

  const debouncedSearch = useDebouncedValue(search)
  const periodOptions = useMemo(getPeriodOptions, [])

  const filter = useMemo(() => {
    const [year, month] = period === ALL ? [] : period.split('-').map(Number)
    return {
      search: debouncedSearch.trim() || null,
      type: type === ALL ? null : type,
      categoryId: categoryId === ALL ? null : categoryId,
      month: month ?? null,
      year: year ?? null,
    }
  }, [debouncedSearch, type, categoryId, period])

  const { data, loading, previousData } = useQuery<{ transactions: TransactionPage }>(TRANSACTIONS_QUERY, {
    variables: { filter, page, perPage: PER_PAGE },
  })
  const { data: categoriesData } = useQuery<{ categories: Category[] }>(CATEGORIES_QUERY)

  const refetchActive = useRefetchActive()
  const [deleteTransaction, { loading: deletingLoading }] = useMutation(DELETE_TRANSACTION_MUTATION)

  const result = data?.transactions ?? previousData?.transactions
  const transactions = result?.items ?? []
  const total = result?.total ?? 0
  const totalPages = result?.totalPages ?? 1

  function changeFilter<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value)
      setPage(1)
    }
  }

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit(transaction: Transaction) {
    setEditing(transaction)
    setDialogOpen(true)
  }

  async function confirmDelete() {
    if (!deleting) return
    try {
      await deleteTransaction({ variables: { id: deleting.id } })
      toast.success('Transação excluída!')
      setDeleting(null)
      if (transactions.length === 1 && page > 1) setPage(page - 1)
      await refetchActive()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const categoryOptions = [
    { value: ALL, label: 'Todas' },
    ...(categoriesData?.categories ?? []).map((category) => ({ value: category.id, label: category.title })),
  ]

  const firstItem = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const lastItem = Math.min(page * PER_PAGE, total)

  return (
    <>
      <PageHeader
        title="Transações"
        subtitle="Gerencie todas as suas transações financeiras"
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus />
            Nova transação
          </Button>
        }
      />

      <Card className="grid gap-4 px-6 pt-5 pb-6 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Buscar" htmlFor="search">
          <Input
            id="search"
            placeholder="Buscar por descrição"
            icon={<Search />}
            value={search}
            onChange={(event) => changeFilter(setSearch)(event.target.value)}
          />
        </Field>
        <Field label="Tipo" htmlFor="type">
          <Select id="type" value={type} onValueChange={changeFilter(setType)} options={TYPE_OPTIONS} />
        </Field>
        <Field label="Categoria" htmlFor="category">
          <Select id="category" value={categoryId} onValueChange={changeFilter(setCategoryId)} options={categoryOptions} />
        </Field>
        <Field label="Período" htmlFor="period">
          <Select id="period" value={period} onValueChange={changeFilter(setPeriod)} options={periodOptions} />
        </Field>
      </Card>

      <Card className="mt-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-medium tracking-wider text-gray-500 uppercase">
                <th className="px-6 py-5 font-medium">Descrição</th>
                <th className="px-4 py-5 text-center font-medium">Data</th>
                <th className="px-4 py-5 text-center font-medium">Categoria</th>
                <th className="px-4 py-5 text-center font-medium">Tipo</th>
                <th className="px-4 py-5 text-right font-medium">Valor</th>
                <th className="px-6 py-5 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className={cn(loading && result && 'opacity-60 transition-opacity')}>
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-200">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <CategoryIcon category={transaction.category} />
                      <span className="font-medium text-gray-800">{transaction.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-gray-600">{formatDate(transaction.date)}</td>
                  <td className="px-4 py-4 text-center">
                    <CategoryTag category={transaction.category} />
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'flex items-center justify-center gap-2 text-sm font-medium',
                        transaction.type === 'income' ? 'text-green-dark' : 'text-red-dark',
                      )}
                    >
                      <TransactionTypeIcon type={transaction.type} />
                      {transaction.type === 'income' ? 'Entrada' : 'Saída'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <TransactionAmount amount={transaction.amount} type={transaction.type} />
                  </td>
                  <td className="px-6 py-4">
                    <RowActions
                      label={transaction.description}
                      onEdit={() => openEdit(transaction)}
                      onDelete={() => setDeleting(transaction)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!result && loading && (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        )}
        {result && transactions.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-500">Nenhuma transação encontrada.</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <span className="text-sm text-gray-700">
            {firstItem} a {lastItem} <span className="mx-1 text-gray-300">|</span> {total}{' '}
            {total === 1 ? 'resultado' : 'resultados'}
          </span>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </Card>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} transaction={editing} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir transação"
        description={`Tem certeza que deseja excluir "${deleting?.description}"? Essa ação não pode ser desfeita.`}
        loading={deletingLoading}
        onConfirm={confirmDelete}
      />
    </>
  )
}
