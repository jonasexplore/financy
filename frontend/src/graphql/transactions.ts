import { gql } from '@apollo/client'

export const TRANSACTION_FIELDS = gql`
  fragment TransactionFields on Transaction {
    id
    description
    amount
    type
    date
    categoryId
    category {
      id
      title
      icon
      color
    }
  }
`

export const TRANSACTIONS_QUERY = gql`
  ${TRANSACTION_FIELDS}
  query Transactions($filter: TransactionFilter, $page: Int, $perPage: Int) {
    transactions(filter: $filter, page: $page, perPage: $perPage) {
      items {
        ...TransactionFields
      }
      total
      page
      perPage
      totalPages
    }
  }
`

export const CREATE_TRANSACTION_MUTATION = gql`
  ${TRANSACTION_FIELDS}
  mutation CreateTransaction($data: TransactionInput!) {
    createTransaction(data: $data) {
      ...TransactionFields
    }
  }
`

export const UPDATE_TRANSACTION_MUTATION = gql`
  ${TRANSACTION_FIELDS}
  mutation UpdateTransaction($id: ID!, $data: TransactionInput!) {
    updateTransaction(id: $id, data: $data) {
      ...TransactionFields
    }
  }
`

export const DELETE_TRANSACTION_MUTATION = gql`
  mutation DeleteTransaction($id: ID!) {
    deleteTransaction(id: $id)
  }
`

export const SUMMARY_QUERY = gql`
  query Summary($month: Int, $year: Int) {
    summary(month: $month, year: $year) {
      balance
      monthIncome
      monthExpense
    }
  }
`
