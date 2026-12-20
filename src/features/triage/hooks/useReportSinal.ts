'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { myGroupKeys } from '@/features/my-group'
import { triageApi } from '../services/triageApi'

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return fallback
}

export function useReportSinal() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (sinal: string) => triageApi.reportSinal(sinal),
    // A non-red-flag report applies an automatic relief to the next few
    // calendar days — refetch so the corredor sees the adjusted plan
    // immediately, without a manual refresh.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myGroupKeys.myGroup }),
  })

  return {
    reportSinal: mutation.mutate,
    reportedCase: mutation.data ?? null,
    isReporting: mutation.isPending,
    isReported: mutation.isSuccess,
    reportError: mutation.isError ? errorMessage(mutation.error, 'Erro ao enviar. Tente novamente.') : null,
    reset: mutation.reset,
  }
}
