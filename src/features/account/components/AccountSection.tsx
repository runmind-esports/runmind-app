'use client'

import { Monitor, Sun, Moon, LogOut } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useTheme } from '@/shared/providers/ThemeProvider'
import type { ThemePreference } from '@/shared/hooks/useTheme'
import { cn } from '@/lib/utils'

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Monitor }[] = [
  { value: 'system', label: 'Sistema', icon: Monitor },
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
]

/**
 * "Conta" tab — appearance preference and session management. Separate
 * from DeleteAccountSection (the "danger zone"), which the settings
 * page renders well below this one, on purpose: this is the part of
 * the tab people actually come back to.
 */
export function AccountSection() {
  const { logout } = useAuth()
  const { preference, setTheme, mounted } = useTheme()

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display font-bold text-lg text-foreground mb-1">Sua conta</h2>
        <p className="text-sm text-foreground-muted">
          Gerencie dados pessoais da sua conta RunMind.
        </p>
      </div>

      <div className="p-5 rounded-2xl border border-border space-y-3">
        <div>
          <h3 className="font-display font-bold text-sm text-foreground mb-1">Aparência</h3>
          <p className="text-sm text-foreground-muted">
            Escolha como o RunMind aparece neste dispositivo.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTheme(value)}
              disabled={!mounted}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-xl px-3 py-3 text-xs font-bold transition-colors disabled:opacity-50',
                mounted && preference === value
                  ? 'bg-accent/15 text-accent'
                  : 'bg-background-tertiary text-foreground-muted hover:text-foreground'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl border border-border space-y-3">
        <div>
          <h3 className="font-display font-bold text-sm text-foreground mb-1">Sessão</h3>
          <p className="text-sm text-foreground-muted">
            Sair da sua conta neste dispositivo.
          </p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-xs font-bold transition-colors hover:text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sair
        </button>
      </div>
    </section>
  )
}
