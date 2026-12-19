'use client'

import { useQuery } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { exceptionsApi } from '../services/exceptionsApi'
import type { ExceptionsFiltro } from '../types/trainer.types'

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return fallback
}

export const exceptionsKeys = {
  queue: (filtro: ExceptionsFiltro) => ['portal', 'trainer', 'exceptions', filtro] as const,
}

// useExceptionsQueue backs both the Dashboard's highlighted count
// (FR1.1/AC1.1.2) and the Fila de Exceções screen (US1.5). Same
// stale-while-erroring behaviour as useGroups — AC1.1.5 requires an error
// banner with retry while keeping the last known value, which React
// Query gives for free by not clearing `data` on a failed refetch.
export function useExceptionsQueue(filtro: ExceptionsFiltro = {}) {
  const { data, isLoading, isError, isFetching, error, dataUpdatedAt, refetch } = useQuery({
    queryKey: exceptionsKeys.queue(filtro),
    queryFn: () => exceptionsApi.listExceptions(filtro),
  })

  return {
    summary: data,
    total: data?.total ?? 0,
    countsByUrgencia: data?.countsByUrgencia,
    items: data?.items ?? [],
    isLoading,
    isError,
    isRetrying: isFetching && isError,
    errorMessage: isError ? errorMessage(error, 'Erro ao carregar a fila de exceções. Tente novamente.') : null,
    dataUpdatedAt,
    refetch,
  }
}
