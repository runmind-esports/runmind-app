'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { tokenStorage } from '@/shared/lib/apiClient'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { whatsappDeviceApi } from '../services/whatsappDeviceApi'
import { DeviceStatus, WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'

export const whatsappDeviceKeys = {
  status: ['whatsapp-device', 'status'] as const,
}

/**
 * sessionStorage flag set right before redirecting the user through a
 * fresh Google/Strava OAuth login for WhatsApp-unlink re-auth, and read
 * back by the OAuth callback pages (`src/app/auth/google/callback`,
 * `src/app/auth/strava/callback`) to know they should land on
 * `/settings?retry_unlink=1` instead of the normal post-login
 * destination. See `.planning/fixes/whatsapp-unlink-reauth-redesign.md`.
 */
export const WHATSAPP_PENDING_UNLINK_KEY = 'whatsapp_device_pending_unlink'

interface ErrorBodyShape {
  code?: unknown
}

/**
 * Narrow the response body to extract the `code` field if present.
 * Avoids `any`; the body shape is server-driven and not part of axios
 * types. Mirrors whatsapp-cta's useWhatsAppInitToken extractErrorCode.
 *
 * Checks against runmid-api's actually-shipped sentinel code for the
 * unlink flow (`REAUTH_REQUIRED` -- see
 * internal/whatsappdevice/domain/errors.go and
 * internal/whatsappdevice/adapters/handler.go in runmid-api). The OTP
 * send/verify codes (`RATE_LIMITED`, `DEVICE_ALREADY_LINKED`,
 * `INVALID_OTP`) were removed with the OTP-based linking UI -- see
 * .planning/fixes/device-link-uses-wame-flow.md -- since linking now
 * goes through whatsapp-cta's wa.me/QR flow instead.
 */
function extractErrorCode(error: unknown): WhatsAppDeviceErrorCode {
  if (!(error instanceof AxiosError)) return null
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = data?.code
  if (code === 'REAUTH_REQUIRED') {
    return code
  }
  return null
}

/**
 * Device status + unlink mutation state machine for the Settings
 * WhatsApp device card. Mirrors useStrava's simpler, non-23h-cached
 * pattern -- device status is a live value that changes on
 * unlink/relink, not a long-lived token.
 */
export function useWhatsAppDevice() {
  const queryClient = useQueryClient()
  const {
    loginWithGoogle,
    isConnectingGoogle,
    loginWithStrava,
    isConnectingStrava,
  } = useAuth()

  const isAuthenticated =
    typeof window !== 'undefined' && !!tokenStorage.getAccessToken()

  const { data: status, isLoading: isLoadingStatus } = useQuery<DeviceStatus | null>({
    queryKey: whatsappDeviceKeys.status,
    queryFn: whatsappDeviceApi.getDevice,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
    enabled: isAuthenticated,
  })

  const unlinkMutation = useMutation({
    mutationFn: () => whatsappDeviceApi.unlink(),
    onSuccess: () => {
      queryClient.setQueryData(whatsappDeviceKeys.status, null)
    },
  })

  const unlink = () => {
    unlinkMutation.mutate()
  }

  /**
   * Called when the unlink confirm modal's "Continuar com Google" /
   * "Continuar com Strava" button is clicked after a REAUTH_REQUIRED
   * response. The provider choice is always made by the person -- RunMind
   * has no stored "which OAuth provider does this user use" field, so we
   * never guess (see 21-01's UnlinkConfirmModal two-step design). Marks
   * the pending-retry flag, then does a full-page OAuth redirect; the
   * callback page picks the flag back up and routes to
   * `/settings?retry_unlink=1`, where the card auto-calls `unlink()`
   * again with the freshly-minted login JWT.
   */
  const reauthenticate = (provider: 'google' | 'strava') => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(WHATSAPP_PENDING_UNLINK_KEY, '1')
    }
    if (provider === 'google') {
      loginWithGoogle()
    } else {
      loginWithStrava()
    }
  }

  // Clears a stale REAUTH_REQUIRED/error state when the user closes the
  // unlink modal, so reopening it later starts back at the plain confirm
  // step instead of jumping straight to the reauth step.
  const cancelUnlink = () => {
    unlinkMutation.reset()
  }

  return {
    isLinked: !!status,
    linkedPhone: status?.phone ?? null,
    linkedAt: status?.linkedAt ?? null,
    isLoadingStatus,

    unlink,
    isUnlinking: unlinkMutation.isPending,
    unlinkErrorCode: extractErrorCode(unlinkMutation.error),
    cancelUnlink,

    reauthWithGoogle: () => reauthenticate('google'),
    reauthWithStrava: () => reauthenticate('strava'),
    isConnectingGoogle,
    isConnectingStrava,
  }
}
