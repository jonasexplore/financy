import type { ReactNode } from 'react'
import { Logo } from '@/components/logo'
import { Card } from '@/components/ui/card'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-12">
      <Logo className="mb-8 h-8" />
      <Card className="w-full max-w-md p-8">
        <header className="mb-8 text-center">
          <h1 className="text-xl font-bold text-gray-800">{title}</h1>
          <p className="mt-1 text-base text-gray-600">{subtitle}</p>
        </header>
        {children}
      </Card>
    </main>
  )
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-sm text-gray-500">
      <span className="h-px flex-1 bg-gray-300" />
      ou
      <span className="h-px flex-1 bg-gray-300" />
    </div>
  )
}
