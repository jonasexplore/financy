import { useMutation, useQuery } from '@apollo/client'
import { ArrowUpDown, Plus, Tag } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { CategoryDialog } from '@/components/categories/category-dialog'
import { CategoryIcon } from '@/components/category-icon'
import { CategoryTag } from '@/components/category-tag'
import { PageHeader } from '@/components/layout/app-layout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { RowActions } from '@/components/ui/row-actions'
import { Spinner } from '@/components/ui/spinner'
import { CATEGORIES_QUERY, DELETE_CATEGORY_MUTATION } from '@/graphql/categories'
import { TRANSACTIONS_QUERY } from '@/graphql/transactions'
import { getErrorMessage } from '@/lib/apollo'
import { getCategoryColor, getCategoryIcon } from '@/lib/category-styles'
import { useRefetchActive } from '@/lib/use-refetch-active'
import { cn, pluralize } from '@/lib/utils'
import type { Category, TransactionPage } from '@/types'

function StatCard({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <Card className="flex items-start gap-4 p-6">
      <span className="mt-1 [&_svg]:size-6">{icon}</span>
      <div className="min-w-0">
        <strong className="block truncate text-[28px] leading-8 font-bold text-gray-800">{value}</strong>
        <span className="mt-2 block text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</span>
      </div>
    </Card>
  )
}

export function CategoriesPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  const { data, loading } = useQuery<{ categories: Category[] }>(CATEGORIES_QUERY)
  const { data: transactionsData } = useQuery<{ transactions: TransactionPage }>(TRANSACTIONS_QUERY, {
    variables: { page: 1, perPage: 1 },
  })

  const refetchActive = useRefetchActive()
  const [deleteCategory, { loading: deletingLoading }] = useMutation(DELETE_CATEGORY_MUTATION)

  const categories = data?.categories ?? []
  const mostUsed = categories.reduce<Category | null>(
    (best, category) =>
      category.transactionsCount > 0 && (!best || category.transactionsCount > best.transactionsCount) ? category : best,
    null,
  )
  const MostUsedIcon = getCategoryIcon(mostUsed?.icon)

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setDialogOpen(true)
  }

  async function confirmDelete() {
    if (!deleting) return
    try {
      await deleteCategory({ variables: { id: deleting.id } })
      toast.success('Categoria excluída!')
      setDeleting(null)
      await refetchActive()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader
        title="Categorias"
        subtitle="Organize suas transações por categorias"
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus />
            Nova categoria
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard icon={<Tag className="text-gray-700" />} value={categories.length} label="Total de categorias" />
        <StatCard
          icon={<ArrowUpDown className="text-purple-base" />}
          value={transactionsData?.transactions.total ?? 0}
          label="Total de transações"
        />
        <StatCard
          icon={<MostUsedIcon className={getCategoryColor(mostUsed?.color).text} />}
          value={mostUsed?.title ?? '—'}
          label="Categoria mais utilizada"
        />
      </div>

      {loading && !data ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : categories.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center gap-4 px-6 py-12 text-center">
          <p className="text-sm text-gray-500">Você ainda não criou nenhuma categoria.</p>
          <Button size="sm" onClick={openCreate}>
            <Plus />
            Criar primeira categoria
          </Button>
        </Card>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <Card className="flex h-full flex-col p-6">
                <div className="flex items-start justify-between gap-2">
                  <CategoryIcon category={category} />
                  <RowActions
                    label={category.title}
                    onEdit={() => openEdit(category)}
                    onDelete={() => setDeleting(category)}
                  />
                </div>
                <h2 className="mt-5 font-semibold text-gray-800">{category.title}</h2>
                <p className={cn('mt-1 flex-1 text-sm text-gray-600', !category.description && 'text-gray-400')}>
                  {category.description || 'Sem descrição'}
                </p>
                <div className="mt-5 flex items-center justify-between gap-2">
                  <CategoryTag category={category} />
                  <span className="shrink-0 text-sm text-gray-600">
                    {pluralize(category.transactionsCount, 'item', 'itens')}
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <CategoryDialog open={dialogOpen} onOpenChange={setDialogOpen} category={editing} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir categoria"
        description={
          deleting?.transactionsCount
            ? `Tem certeza que deseja excluir "${deleting.title}"? ${deleting.transactionsCount === 1 ? 'A transação dessa categoria ficará' : `As ${deleting.transactionsCount} transações dessa categoria ficarão`} sem categoria.`
            : `Tem certeza que deseja excluir "${deleting?.title}"?`
        }
        loading={deletingLoading}
        onConfirm={confirmDelete}
      />
    </>
  )
}
