'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Tag, Users, UserPlus, LogOut, LayoutDashboard, FolderKanban, ListTodo, ShieldAlert, CalendarDays, Calculator } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePortalAuth } from '../hooks/usePortalAuth'

// Admin-role nav (/portal/promo-codes, /portal/accounts, /portal/waitlist, /portal/events).
const adminNavItems = [
  { href: '/portal/promo-codes', label: 'Códigos promocionais', icon: Tag, isActive: (pathname: string) => pathname === '/portal/promo-codes' },
  { href: '/portal/accounts', label: 'Usuários', icon: Users, isActive: (pathname: string) => pathname === '/portal/accounts' },
  { href: '/portal/waitlist', label: 'Primeiro Pelotão', icon: UserPlus, isActive: (pathname: string) => pathname === '/portal/waitlist' },
  { href: '/portal/events', label: 'Eventos', icon: CalendarDays, isActive: (pathname: string) => pathname === '/portal/events' },
] as const

// Trainer-role nav — FR1/AC1.1.1: items replacing TrainerPortal's old
// internal tabs. "Dashboard" is the overview + exceptions counter;
// "Grupos" is the sortable headcount table (GroupsListPage) — the two
// used to both land on the same grid, which made them look redundant.
// Grupos stays active while browsing any group detail page too.
const trainerNavItems = [
  {
    href: '/portal/trainer',
    label: 'Dashboard',
    icon: LayoutDashboard,
    isActive: (pathname: string) => pathname === '/portal/trainer',
  },
  {
    href: '/portal/trainer/groups',
    label: 'Grupos',
    icon: FolderKanban,
    isActive: (pathname: string) => pathname.startsWith('/portal/trainer/groups'),
  },
  {
    href: '/portal/trainer/exceptions',
    label: 'Fila de Exceções',
    icon: ListTodo,
    isActive: (pathname: string) => pathname === '/portal/trainer/exceptions',
  },
  {
    href: '/portal/trainer/triage',
    label: 'Triagem de Segurança',
    icon: ShieldAlert,
    isActive: (pathname: string) => pathname === '/portal/trainer/triage',
  },
  {
    href: '/portal/trainer/method',
    label: 'Método',
    icon: Calculator,
    isActive: (pathname: string) => pathname.startsWith('/portal/trainer/method'),
  },
] as const

export function PortalSidebar() {
  const pathname = usePathname()
  const { email, role, logout } = usePortalAuth()

  const navItems = role === 'trainer' ? trainerNavItems : adminNavItems

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-border bg-background-secondary">
      <div className="h-14 flex items-center px-5 border-b border-border">
        <span className="font-display font-bold text-sm text-foreground">Portal RunMind</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = item.isActive(pathname)

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-bold transition-colors',
                active
                  ? 'bg-accent/10 text-accent'
                  : 'text-foreground-muted hover:text-foreground hover:bg-background-tertiary'
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border space-y-2">
        <p className="px-3 text-xs text-foreground-muted truncate">{email}</p>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-bold text-foreground-muted transition-colors hover:text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </aside>
  )
}
