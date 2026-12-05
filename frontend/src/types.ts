export type TransactionType = 'income' | 'expense'

export interface User {
  id: string
  name: string
  email: string
}

export interface Category {
  id: string
  title: string
  description: string | null
  icon: string
  color: string
  transactionsCount: number
  totalAmount: number
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  date: string
  categoryId: string | null
  category: Pick<Category, 'id' | 'title' | 'icon' | 'color'> | null
}

export interface TransactionPage {
  items: Transaction[]
  total: number
  page: number
  perPage: number
  totalPages: number
}

export interface Summary {
  balance: number
  monthIncome: number
  monthExpense: number
}
