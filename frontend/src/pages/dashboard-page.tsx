import { useQuery } from '@apollo/client'
import { ChevronRight, CircleArrowDown, CircleArrowUp, Plus, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CategoryIcon } from '@/components/category-icon'
import { CategoryTag } from '@/components/category-tag'
import { TransactionAmount } from '@/components/transactions/transaction-amount'
import { TransactionDialog } from '@/components/transactions/transaction-dialog'
import { TransactionTypeIcon } from '@/components/transactions/transaction-type-icon'
import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { CATEGORIES_QUERY } from '@/graphql/categories'
import { SUMMARY_QUERY, TRANSACTIONS_QUERY } from '@/graphql/transactions'
import { formatCurrency, formatDate, pluralize } from '@/lib/utils'
import type { Category, Summary, TransactionPage } from '@/types'

function SummaryCard({ icon, label, value }: { icon: ReactNode; label: string; value?: number }) {
  return (
    <Card className="flex flex-col gap-4 p-6">
      <span className="flex items-center gap-3 text-xs font-medium tracking-wider text-gray-500 uppercase [&_svg]:size-5">
        {icon}
        {label}
      </span>
      <strong className="text-[28px] leading-8 font-bold text-gray-800">
        {value === undefined ? '—' : formatCurrency(value)}
      </strong>
    </Card>
  )
}

function SectionHeader({ title, link }: { title: string; link: { to: string; label: string } }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
      <h2 className="text-xs font-medium tracking-wider text-gray-500 uppercase">{title}</h2>
      <Link to={link.to} className="flex items-center gap-1 text-sm font-medium text-brand-base hover:underline">
        {link.label}
        <ChevronRight className="size-4" />
      </Link>
    </div>
  )
}

function EmptyState({ children }: { children: ReactNode }) {
  return <p className="px-6 py-10 text-center text-sm text-gray-500">{children}</p>
}

export function DashboardPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const now = new Date()

  const { data: summaryData } = useQuery<{ summary: Summary }>(SUMMARY_QUERY, {
    variables: { month: now.getMonth() + 1, year: now.getFullYear() },
  })
  const { data: transactionsData, loading: loadingTransactions } = useQuery<{ transactions: TransactionPage }>(
    TRANSACTIONS_QUERY,
    { variables: { page: 1, perPage: 5 } },
  )
  const { data: categoriesData, loading: loadingCategories } = useQuery<{ categories: Category[] }>(CATEGORIES_QUERY)

  const summary = summaryData?.summary
  const transactions = transactionsData?.transactions.items ?? []
  const categories = [...(categoriesData?.categories ?? [])]
    .sort((a, b) => b.transactionsCount - a.transactionsCount || b.totalAmount - a.totalAmount)
    .slice(0, 5)

  return (
    <>
      <div className="grid gap-6 md:grid-cols-3">
        <SummaryCard icon={<Wallet className="text-purple-base" />} label="Saldo total" value={summary?.balance} />
        <SummaryCard
          icon={<CircleArrowUp className="text-success" />}
          label="Receitas do mês"
          value={summary?.monthIncome}
        />
        <SummaryCard
          icon={<CircleArrowDown className="text-danger" />}
          label="Despesas do mês"
          value={summary?.monthExpense}
        />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_325px]">
        <Card>
          <SectionHeader title="Transações recentes" link={{ to: '/transacoes', label: 'Ver todas' }} />

          {loadingTransactions && !transactionsData ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : transactions.length === 0 ? (
            <EmptyState>Nenhuma transação registrada ainda.</EmptyState>
          ) : (
            <ul>
              {transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-gray-200 px-6 py-4 sm:grid-cols-[1fr_140px_140px]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <CategoryIcon category={transaction.category} />
                    <div className="min-w-0">
                      <p className="truncate text-base font-medium text-gray-800">{transaction.description}</p>
                      <p className="text-sm text-gray-600">{formatDate(transaction.date)}</p>
                    </div>
                  </div>
                  <div className="hidden justify-center sm:flex">
                    <CategoryTag category={transaction.category} />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <TransactionAmount amount={transaction.amount} type={transaction.type} />
                    <TransactionTypeIcon type={transaction.type} />
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex justify-center py-5">
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="flex items-center gap-1 text-sm font-medium text-brand-base hover:underline"
            >
              <Plus className="size-4" />
              Nova transação
            </button>
          </div>
        </Card>

        <Card>
          <SectionHeader title="Categorias" link={{ to: '/categorias', label: 'Gerenciar' }} />

          {loadingCategories && !categoriesData ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : categories.length === 0 ? (
            <EmptyState>Nenhuma categoria criada ainda.</EmptyState>
          ) : (
            <ul className="flex flex-col gap-5 p-6">
              {categories.map((category) => (
                <li key={category.id} className="grid grid-cols-[1fr_auto_90px] items-center gap-3">
                  <div className="min-w-0">
                    <CategoryTag category={category} />
                  </div>
                  <span className="text-sm text-gray-600">{pluralize(category.transactionsCount, 'item', 'itens')}</span>
                  <span className="text-right text-sm font-semibold text-gray-800">
                    {formatCurrency(category.totalAmount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
