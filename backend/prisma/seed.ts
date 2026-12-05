import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const DEMO_USER = { name: 'Conta Teste', email: 'teste@financy.com', password: '12345678' }

const CATEGORIES = [
  { key: 'alimentacao', title: 'Alimentação', description: 'Restaurantes, delivery e refeições', icon: 'utensils', color: 'blue' },
  { key: 'entretenimento', title: 'Entretenimento', description: 'Cinema, jogos e lazer', icon: 'ticket', color: 'pink' },
  { key: 'investimento', title: 'Investimento', description: 'Aplicações e retornos financeiros', icon: 'piggy-bank', color: 'green' },
  { key: 'mercado', title: 'Mercado', description: 'Compras de supermercado e mantimentos', icon: 'shopping-cart', color: 'orange' },
  { key: 'salario', title: 'Salário', description: 'Renda mensal e bonificações', icon: 'briefcase-business', color: 'green' },
  { key: 'saude', title: 'Saúde', description: 'Medicamentos, consultas e exames', icon: 'heart-pulse', color: 'red' },
  { key: 'transporte', title: 'Transporte', description: 'Gasolina, transporte público e viagens', icon: 'car-front', color: 'purple' },
  { key: 'utilidades', title: 'Utilidades', description: 'Energia, água, internet e telefone', icon: 'tool-case', color: 'yellow' },
] as const

type CategoryKey = (typeof CATEGORIES)[number]['key']

function daysAgo(days: number) {
  const date = new Date()
  date.setUTCHours(12, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() - days)
  return date
}

const TRANSACTIONS: { description: string; amount: number; type: 'income' | 'expense'; days: number; category: CategoryKey }[] = [
  { description: 'Pagamento de Salário', amount: 4250, type: 'income', days: 0, category: 'salario' },
  { description: 'Jantar no Restaurante', amount: 89.5, type: 'expense', days: 1, category: 'alimentacao' },
  { description: 'Posto de Gasolina', amount: 100, type: 'expense', days: 2, category: 'transporte' },
  { description: 'Compras no Mercado', amount: 156.8, type: 'expense', days: 3, category: 'mercado' },
  { description: 'Retorno de Investimento', amount: 340.25, type: 'income', days: 5, category: 'investimento' },
  { description: 'Aluguel', amount: 1700, type: 'expense', days: 6, category: 'utilidades' },
  { description: 'Freelance', amount: 2500, type: 'income', days: 8, category: 'salario' },
  { description: 'Compras Jantar', amount: 150, type: 'expense', days: 10, category: 'mercado' },
  { description: 'Cinema', amount: 88, type: 'expense', days: 12, category: 'entretenimento' },
  { description: 'Farmácia', amount: 64.9, type: 'expense', days: 15, category: 'saude' },
  { description: 'Uber', amount: 32.4, type: 'expense', days: 18, category: 'transporte' },
  { description: 'Conta de Internet', amount: 119.9, type: 'expense', days: 25, category: 'utilidades' },
  { description: 'Almoço com a equipe', amount: 72, type: 'expense', days: 33, category: 'alimentacao' },
  { description: 'Pagamento de Salário', amount: 4250, type: 'income', days: 31, category: 'salario' },
]

async function main() {
  await prisma.user.deleteMany({ where: { email: DEMO_USER.email } })

  const user = await prisma.user.create({
    data: { ...DEMO_USER, password: await bcrypt.hash(DEMO_USER.password, 10) },
  })

  const categoryIds = {} as Record<CategoryKey, string>
  for (const { key, ...data } of CATEGORIES) {
    const category = await prisma.category.create({ data: { ...data, userId: user.id } })
    categoryIds[key] = category.id
  }

  for (const { days, category, ...data } of TRANSACTIONS) {
    await prisma.transaction.create({
      data: { ...data, date: daysAgo(days), categoryId: categoryIds[category], userId: user.id },
    })
  }

  console.log(`Seed concluído: ${DEMO_USER.email} / ${DEMO_USER.password}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
