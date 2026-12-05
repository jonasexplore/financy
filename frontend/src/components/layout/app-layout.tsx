import { Link, NavLink, Outlet } from 'react-router-dom'
import { Avatar } from '@/components/avatar'
import { Logo } from '@/components/logo'
import { useAuth } from '@/contexts/auth-context'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/transacoes', label: 'Transações' },
  { to: '/categorias', label: 'Categorias' },
]

export function AppLayout() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid h-[69px] max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center px-6 lg:px-12">
          <Link to="/" aria-label="Dashboard" className="justify-self-start">
            <Logo />
          </Link>
          <nav className="flex items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'text-sm transition-colors hover:text-brand-base',
                    isActive ? 'font-semibold text-brand-base' : 'text-gray-600',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/perfil" aria-label="Meu perfil" className="justify-self-end">
            <Avatar name={user?.name ?? ''} />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1280px] px-6 py-12 lg:px-12">
        <Outlet />
      </main>
    </div>
  )
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
        <p className="mt-0.5 text-base text-gray-600">{subtitle}</p>
      </div>
      {action}
    </div>
  )
}
