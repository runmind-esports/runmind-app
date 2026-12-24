'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useDeleteAccount } from '../hooks/useDeleteAccount'
import { DeleteAccountModal } from './DeleteAccountModal'

/**
 * "Conta" tab danger zone -- LGPD right-to-erasure (art. 16) account
 * deletion. Fulfills the in-app flow promised by
 * src/app/data-deletion/page.tsx ("Role até a aba Conta. Clique em
 * Excluir minha conta e confirme.").
 *
 * Deliberately understated at rest (no red card, no warning icon) and
 * rendered well below AccountSection, separated by its own top border
 * -- the destructive weight belongs in DeleteAccountModal's
 * confirmation step, not on a settings tab someone scrolls past daily.
 */
export function DeleteAccountSection() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const searchParams = useSearchParams()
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
    <section className="pt-8 mt-4 border-t border-border space-y-2">
      <h3 className="font-display font-bold text-sm text-foreground-muted">
        Excluir conta
      </h3>
      <p className="text-xs text-foreground-muted max-w-md">
        Apaga permanentemente seu perfil, treinos, integrações e vínculo do WhatsApp, e
        cancela sua assinatura. Essa ação não pode ser desfeita.
      </p>

      <button
        onClick={() => setIsModalOpen(true)}
        className="px-4 py-2 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold transition-all hover:text-red-500 hover:bg-red-500/10"
      >
        Excluir minha conta
      </button>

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
