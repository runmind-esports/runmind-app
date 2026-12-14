'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { tokenStorage } from '@/shared/lib/apiClient'
import { whatsappDeviceApi } from '../services/whatsappDeviceApi'
import { DeviceStatus, WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'

export const whatsappDeviceKeys = {
  status: ['whatsapp-device', 'status'] as const,
}

interface ErrorBodyShape {
  code?: unknown
}

/**
 * Narrow the response body to extract the `code` field if present.
 * Avoids `any`; the body shape is server-driven and not part of axios
 * types. Mirrors whatsapp-cta's useWhatsAppInitToken extractErrorCode.
 *
 * NOTE: checks against this feature's draft code names (`INVALID_CODE` /
 * `WRONG_PASSWORD`), not runmid-api's actually-shipped sentinel codes
 * (`INVALID_OTP` / `INVALID_PASSWORD` -- see
 * internal/whatsappdevice/domain/errors.go in runmid-api, committed
 * 2026-12-14). See the matching note in
 * ../types/whatsapp-device.types.ts for why this divergence is being
 * carried forward intentionally rather than fixed here -- Plan 21-02
 * hardcodes comparisons against these same draft names. Until
 * reconciled, a real 401 from these two endpoints falls through to
 * `null` (generic error) instead of the specific copy.
 */
function extractErrorCode(error: unknown): WhatsAppDeviceErrorCode {
  if (!(error instanceof AxiosError)) return null
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = data?.code
  if (
    code === 'RATE_LIMITED' ||
    code === 'DEVICE_ALREADY_LINKED' ||
    code === 'INVALID_CODE' ||
    code === 'WRONG_PASSWORD'
  ) {
    return code
  }
  return null
}

/**
 * Device status + OTP/unlink mutation state machine for the Settings
 * WhatsApp device card. Mirrors useStrava's simpler, non-23h-cached
 * pattern -- device status is a live value that changes on
 * unlink/relink, not a long-lived token.
 */
export function useWhatsAppDevice() {
  const queryClient = useQueryClient()

  const isAuthenticated =
    typeof window !== 'undefined' && !!tokenStorage.getAccessToken()

  const { data: status, isLoading: isLoadingStatus } = useQuery<DeviceStatus | null>({
    queryKey: whatsappDeviceKeys.status,
    queryFn: whatsappDeviceApi.getDevice,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
    enabled: isAuthenticated,
  })

  // The phone number currently mid-OTP-verification (set by sendOtp,
  // cleared on successful verify or cancelOtp).
  const [pendingPhone, setPendingPhone] = useState<string | null>(null)

  const sendOtpMutation = useMutation({
    mutationFn: (phone: string) => whatsappDeviceApi.sendOtp(phone),
  })

  const verifyOtpMutation = useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      whatsappDeviceApi.verifyOtp(phone, code),
    onSuccess: (data) => {
      queryClient.setQueryData(whatsappDeviceKeys.status, data)
      setPendingPhone(null)
    },
  })

  const unlinkMutation = useMutation({
    mutationFn: (password: string) => whatsappDeviceApi.unlink(password),
    onSuccess: () => {
      queryClient.setQueryData(whatsappDeviceKeys.status, null)
    },
  })

  const sendOtp = (phone: string) => {
    setPendingPhone(phone)
    sendOtpMutation.mutate(phone)
  }

  const verifyOtp = (code: string) => {
    if (!pendingPhone) return
    verifyOtpMutation.mutate({ phone: pendingPhone, code })
  }

  const unlink = (password: string) => {
    unlinkMutation.mutate(password)
  }

  // Clears stale error codes when the user backs out of the OTP step.
  const cancelOtp = () => {
    setPendingPhone(null)
    sendOtpMutation.reset()
    verifyOtpMutation.reset()
  }

  return {
    isLinked: !!status,
    linkedPhone: status?.phone ?? null,
    linkedAt: status?.linkedAt ?? null,
    isLoadingStatus,

    pendingPhone,

    sendOtp,
    isSendingOtp: sendOtpMutation.isPending,
    sendOtpErrorCode: extractErrorCode(sendOtpMutation.error),

    verifyOtp,
    isVerifying: verifyOtpMutation.isPending,
    verifyErrorCode: extractErrorCode(verifyOtpMutation.error),

    unlink,
    isUnlinking: unlinkMutation.isPending,
    unlinkErrorCode: extractErrorCode(unlinkMutation.error),

    cancelOtp,
  }
}
