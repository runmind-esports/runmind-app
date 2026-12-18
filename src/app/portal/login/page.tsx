'use client'

import { useState, FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { usePortalAuth } from '@/features/portal-auth'

export default function PortalLoginPage() {
  const { login, isLoggingIn, loginError } = usePortalAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    login({ email, password })
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display font-bold text-xl text-foreground mb-1">Portal RunMind</h1>
          <p className="text-sm text-foreground-muted">Acesso restrito à equipe.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-background-secondary border border-border rounded-2xl p-6 space-y-4">
          {loginError && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {loginError}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className="w-full px-3 py-2.5 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isLoggingIn && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Entrar
          </button>
        </form>
      </div>
    </div>
  )
}
