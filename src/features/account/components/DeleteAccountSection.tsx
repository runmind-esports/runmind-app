'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AlertTriangle, LogOut } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useDeleteAccount } from '../hooks/useDeleteAccount'
import { DeleteAccountModal } from './DeleteAccountModal'

/**
 * "Conta" tab danger zone -- LGPD right-to-erasure (art. 16) account
 * deletion. Fulfills the in-app flow promised by
 * src/app/data-deletion/page.tsx ("Role até a aba Conta. Clique em
 * Excluir minha conta e confirme.").
 */
export function DeleteAccountSection() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const searchParams = useSearchParams()
  const { logout } = useAuth()
  const {
    email,
    deleteAccount,
    isDeleting,
    deleteErrorCode,
    deleteFailed,
    cancelDelete,
    reauthWithGoogle,
    reauthWithStrava,
    isConnectingGoogle,
    isConnectingStrava,
  } = useDeleteAccount()

  // Account-deletion re-auth retry: the person completed a fresh
  // Google/Strava login after a REAUTH_REQUIRED response and landed back
  // here via /settings?retry_delete_account=1 (set by the OAuth callback
  // pages, mirroring the WhatsApp unlink retry pattern). Reopen the
  // modal and retry the delete call with the freshly-minted JWT.
  useEffect(() => {
    if (searchParams.get('retry_delete_account') === '1') {
      setIsModalOpen(true)
      deleteAccount()
      window.history.replaceState({}, '', '/settings')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const handleClose = () => {
    setIsModalOpen(false)
    cancelDelete()
  }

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

      <div className="p-5 rounded-2xl border border-red-500/20 bg-red-500/5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="w-4.5 h-4.5 text-red-500" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm text-foreground mb-1">
              Excluir conta
            </h3>
            <p className="text-sm text-foreground-muted">
              Apaga permanentemente seu perfil, treinos, integrações e vínculo do WhatsApp, e
              cancela sua assinatura. Essa ação não pode ser desfeita.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold transition-all hover:text-red-500 hover:bg-red-500/10"
        >
          Excluir minha conta
        </button>
      </div>

      <DeleteAccountModal
        isOpen={isModalOpen}
        email={email}
        isSubmitting={isDeleting}
        errorCode={deleteErrorCode}
        hasGenericError={deleteFailed}
        onConfirm={deleteAccount}
        onClose={handleClose}
        onReauthGoogle={reauthWithGoogle}
        onReauthStrava={reauthWithStrava}
        isConnectingGoogle={isConnectingGoogle}
        isConnectingStrava={isConnectingStrava}
      />
    </section>
  )
}
