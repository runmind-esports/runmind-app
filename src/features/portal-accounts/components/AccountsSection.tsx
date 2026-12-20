'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePortalAuth } from '@/features/portal-auth'
import { usePortalAccountsAdmin } from '../hooks/usePortalAccountsAdmin'
import { PortalAccountFormModal, PortalAccountFormValues } from './PortalAccountFormModal'
import { PortalAccountsTable } from './PortalAccountsTable'
import { DeletePortalAccountModal } from './DeletePortalAccountModal'
import type { PortalAccount } from '../types/portal-account.types'

export function AccountsSection() {
  const { id: currentUserId } = usePortalAuth()
  const {
    accounts,
    isLoading,
    create,
    isCreating,
    update,
    isUpdating,
    formError,
    clearFormError,
    remove,
    deletingId,
    deleteError,
  } = usePortalAccountsAdmin()

  const [formModal, setFormModal] = useState<{ mode: 'create' | 'edit'; account?: PortalAccount } | null>(null)
  const [accountToDelete, setAccountToDelete] = useState<PortalAccount | null>(null)

  const openCreateModal = () => {
    clearFormError()
    setFormModal({ mode: 'create' })
  }

  const openEditModal = (account: PortalAccount) => {
    clearFormError()
    setFormModal({ mode: 'edit', account })
  }

  const closeFormModal = () => {
    clearFormError()
    setFormModal(null)
  }

  const handleSubmit = (values: PortalAccountFormValues) => {
    if (formModal?.mode === 'edit' && formModal.account) {
      update(
        { id: formModal.account.id, email: values.email, role: values.role, password: values.password },
        { onSuccess: () => setFormModal(null) }
      )
    } else {
      create(
        { email: values.email, role: values.role, password: values.password ?? '' },
        { onSuccess: () => setFormModal(null) }
      )
    }
  }

  const handleDelete = () => {
    if (!accountToDelete) return
    remove(accountToDelete.id, { onSuccess: () => setAccountToDelete(null) })
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-foreground mb-1">Usuários</h2>
          <p className="text-sm text-foreground-muted">Gerencie quem tem acesso ao Portal RunMind (admin ou treinador).</p>
        </div>
        <button
          onClick={openCreateModal}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          Novo usuário
        </button>
      </div>

      <PortalAccountsTable
        accounts={accounts}
        isLoading={isLoading}
        currentUserId={currentUserId}
        onEdit={openEditModal}
        onDelete={setAccountToDelete}
        deletingId={deletingId}
      />

      <PortalAccountFormModal
        isOpen={formModal !== null}
        mode={formModal?.mode ?? 'create'}
        initialValues={formModal?.account}
        isSubmitting={isCreating || isUpdating}
        formError={formError}
        onSubmit={handleSubmit}
        onClose={closeFormModal}
      />

      <DeletePortalAccountModal
        isOpen={accountToDelete !== null}
        email={accountToDelete?.email ?? null}
        isSubmitting={deletingId === accountToDelete?.id}
        errorMessage={deleteError}
        onConfirm={handleDelete}
        onClose={() => setAccountToDelete(null)}
      />
    </section>
  )
}
