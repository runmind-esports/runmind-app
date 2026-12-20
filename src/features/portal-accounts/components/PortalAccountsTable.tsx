'use client'

import { Loader2, Pencil, Trash2 } from 'lucide-react'
import type { PortalAccount, PortalRole } from '../types/portal-account.types'

const roleLabels: Record<PortalRole, string> = {
  admin: 'Admin',
  trainer: 'Treinador',
}

interface PortalAccountsTableProps {
  accounts: PortalAccount[]
  isLoading: boolean
  currentUserId: string | null
  onEdit: (account: PortalAccount) => void
  onDelete: (account: PortalAccount) => void
  deletingId?: string
}

export function PortalAccountsTable({
  accounts,
  isLoading,
  currentUserId,
  onEdit,
  onDelete,
  deletingId,
}: PortalAccountsTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center text-foreground-muted text-sm gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando usuários...
      </div>
    )
  }

  if (accounts.length === 0) {
    return (
      <div className="p-8 text-center text-foreground-muted text-sm">
        Nenhum usuário criado ainda.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background-secondary text-left text-xs text-foreground-muted">
            <th className="px-4 py-3 font-semibold">E-mail</th>
            <th className="px-4 py-3 font-semibold">Papel</th>
            <th className="px-4 py-3 font-semibold">Criado em</th>
            <th className="px-4 py-3 font-semibold"></th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => {
            const isSelf = account.id === currentUserId
            return (
              <tr key={account.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-bold text-foreground">
                  {account.email}
                  {isSelf && <span className="ml-2 text-xs font-normal text-foreground-muted">(você)</span>}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-accent/10 text-accent">
                    {roleLabels[account.role]}
                  </span>
                </td>
                <td className="px-4 py-3 text-foreground-muted">
                  {new Date(account.createdAt).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => onEdit(account)}
                      className="text-foreground-muted hover:text-foreground transition-colors"
                      aria-label="Editar"
                      title="Editar"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(account)}
                      disabled={isSelf || deletingId === account.id}
                      className="text-foreground-muted hover:text-red-500 transition-colors disabled:opacity-30 disabled:hover:text-foreground-muted"
                      aria-label="Excluir"
                      title={isSelf ? 'Você não pode excluir a própria conta' : 'Excluir'}
                    >
                      {deletingId === account.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
