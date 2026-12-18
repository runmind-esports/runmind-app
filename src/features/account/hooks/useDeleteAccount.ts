'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { useRouter } from 'next/navigation'
import { tokenStorage } from '@/shared/lib/apiClient'
import { authApi } from '@/features/auth/services/authApi'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { accountApi } from '../services/accountApi'
import { AccountErrorCode } from '../types/account.types'

/**
 * sessionStorage flag set right before redirecting the user through a
 * fresh Google/Strava OAuth login for account-deletion re-auth, read
 * back by the OAuth callback pages to route to
 * `/settings?retry_delete_account=1` instead of the normal post-login
 * destination. Mirrors WHATSAPP_PENDING_UNLINK_KEY.
 */
export const ACCOUNT_DELETE_PENDING_KEY = 'account_delete_pending'

interface ErrorBodyShape {
  code?: unknown
}

function extractErrorCode(error: unknown): AccountErrorCode {
  if (!(error instanceof AxiosError)) return null
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = data?.code
  if (code === 'REAUTH_REQUIRED') {
    return code
  }
  return null
}

/**
 * Account-deletion mutation + reauth state machine for the Settings
 * "Conta" tab. Mirrors useWhatsAppDevice's unlink flow: plain confirm
 * first, and on a REAUTH_REQUIRED response the caller redirects through
 * a fresh OAuth login and retries automatically.
 */
export function useDeleteAccount() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const {
    profile,
    loginWithGoogle,
    isConnectingGoogle,
    loginWithStrava,
    isConnectingStrava,
  } = useAuth()

  const deleteMutation = useMutation({
    mutationFn: () => accountApi.deleteAccount(),
    onSuccess: () => {
      // Irreversible success: the account no longer exists server-side,
      // so there's nothing to keep a session for. Clear everything and
      // send the person to a logged-out surface, same as logout().
      authApi.logout()
      queryClient.clear()
      router.push('/login?account_deleted=1')
    },
  })

  const deleteAccount = () => {
    deleteMutation.mutate()
  }

  const reauthenticate = (provider: 'google' | 'strava') => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(ACCOUNT_DELETE_PENDING_KEY, '1')
    }
    if (provider === 'google') {
      loginWithGoogle()
    } else {
      loginWithStrava()
    }
  }

  // Clears a stale REAUTH_REQUIRED/error state when the modal is closed,
  // so reopening it later starts back at the plain confirm step.
  const cancelDelete = () => {
    deleteMutation.reset()
  }

  return {
    isAuthenticated: typeof window !== 'undefined' && !!tokenStorage.getAccessToken(),
    email: profile?.email ?? null,

    deleteAccount,
    isDeleting: deleteMutation.isPending,
    deleteErrorCode: extractErrorCode(deleteMutation.error),
    deleteFailed: deleteMutation.isError && !extractErrorCode(deleteMutation.error),
    cancelDelete,

    reauthWithGoogle: () => reauthenticate('google'),
    reauthWithStrava: () => reauthenticate('strava'),
    isConnectingGoogle,
    isConnectingStrava,
  }
}
