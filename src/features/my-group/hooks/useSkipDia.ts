'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { myGroupApi } from '../services/myGroupApi'
import { myGroupKeys } from './useMyGroup'

export function useSkipDia() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({ semana, diaIndex }: { semana: number; diaIndex: number }) => myGroupApi.skipDia(semana, diaIndex),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myGroupKeys.myGroup }),
  })

  return {
    skipDia: mutation.mutate,
    isSkipping: mutation.isPending,
  }
}
