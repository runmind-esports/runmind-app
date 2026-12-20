'use client'

import { useState, FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'
import type { PortalRole } from '../types/portal-account.types'

export interface PortalAccountFormValues {
  email: string
  role: PortalRole
  password?: string
}

interface PortalAccountFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialValues?: { email: string; role: PortalRole }
  isSubmitting: boolean
  formError: string | null
  onSubmit: (values: PortalAccountFormValues) => void
  onClose: () => void
}

const MIN_PASSWORD_LENGTH = 8

export function PortalAccountFormModal({
  isOpen,
  mode,
  initialValues,
  isSubmitting,
  formError,
  onSubmit,
  onClose,
}: PortalAccountFormModalProps) {
  const [email, setEmail] = useState(initialValues?.email ?? '')
  const [role, setRole] = useState<PortalRole>(initialValues?.role ?? 'trainer')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  if (!isOpen) return null

  const passwordRequired = mode === 'create'
  const hasPasswordInput = password.length > 0 || confirmPassword.length > 0
  const passwordTooShort = (passwordRequired || hasPasswordInput) && password.length > 0 && password.length < MIN_PASSWORD_LENGTH
  const passwordsMismatch = (passwordRequired || hasPasswordInput) && password !== confirmPassword
  const canSubmit = !passwordTooShort && !passwordsMismatch && (!passwordRequired || password.length >= MIN_PASSWORD_LENGTH)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit({
      email: email.trim(),
      role,
      password: password || undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="relative mx-4 w-full max-w-md bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">
            {mode === 'create' ? 'Novo usuário' : 'Editar usuário'}
          </h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {formError && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              placeholder="joelson@runmind.com.br"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Papel</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as PortalRole)}
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            >
              <option value="trainer">Treinador</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">
              {mode === 'create' ? 'Senha' : 'Nova senha (opcional)'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={passwordRequired}
              minLength={MIN_PASSWORD_LENGTH}
              placeholder={mode === 'create' ? 'Mínimo 8 caracteres' : 'Deixe em branco para manter a atual'}
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Repetir senha</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required={passwordRequired || password.length > 0}
              placeholder="Repita a senha"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
            {passwordTooShort && (
              <p className="text-xs text-red-500">A senha deve ter pelo menos {MIN_PASSWORD_LENGTH} caracteres.</p>
            )}
            {!passwordTooShort && passwordsMismatch && (
              <p className="text-xs text-red-500">As senhas não coincidem.</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !canSubmit}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {mode === 'create' ? 'Criar usuário' : 'Salvar alterações'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
