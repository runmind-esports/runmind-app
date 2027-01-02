'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { methodApi } from '../services/methodApi'
import { apiErrorMessage, apiFieldErrors } from '../utils/format'
import type { MetodoResponse, Params, SimularRequest } from '../types/method.types'

export const methodKeys = {
  metodo: ['portal', 'trainer', 'metodo'] as const,
  versoes: ['portal', 'trainer', 'metodo', 'versoes'] as const,
  pendencias: ['portal', 'trainer', 'metodo', 'pendencias'] as const,
}

// useMethod backs the "Método" section: the published version, the single
// draft, the spec catalog, and the draft lifecycle (save / discard /
// publish). Local edits live in the page component, not here.
export function useMethod() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: methodKeys.metodo,
    queryFn: methodApi.getMetodo,
    retry: false,
  })

  const saveMutation = useMutation({
    mutationFn: (params: Params) => methodApi.saveRascunho(params),
    onSuccess: ({ rascunho }) => {
      queryClient.setQueryData<MetodoResponse>(methodKeys.metodo, (prev) => (prev ? { ...prev, rascunho } : prev))
    },
  })

  const discardMutation = useMutation({
    mutationFn: () => methodApi.discardRascunho(),
    onSuccess: () => {
      queryClient.setQueryData<MetodoResponse>(methodKeys.metodo, (prev) => (prev ? { ...prev, rascunho: null } : prev))
    },
  })

  const publishMutation = useMutation({
    mutationFn: (nota: string) => methodApi.publicar(nota),
    onSuccess: ({ publicada }) => {
      queryClient.setQueryData<MetodoResponse>(methodKeys.metodo, (prev) =>
        prev ? { ...prev, publicada, rascunho: null } : prev
      )
      queryClient.invalidateQueries({ queryKey: methodKeys.metodo })
      queryClient.invalidateQueries({ queryKey: methodKeys.versoes })
    },
  })

  return {
    metodo: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? apiErrorMessage(query.error, 'Erro ao carregar o método. Tente novamente.') : null,
    refetch: query.refetch,

    saveDraft: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    saveFieldErrors: saveMutation.isError ? apiFieldErrors(saveMutation.error) : null,
    saveError: saveMutation.isError
      ? apiErrorMessage(saveMutation.error, 'Erro ao salvar o rascunho. Tente novamente.')
      : null,
    resetSave: saveMutation.reset,

    discardDraft: discardMutation.mutateAsync,
    isDiscarding: discardMutation.isPending,
    discardError: discardMutation.isError
      ? apiErrorMessage(discardMutation.error, 'Erro ao descartar o rascunho. Tente novamente.')
      : null,
    resetDiscard: discardMutation.reset,

    publish: publishMutation.mutateAsync,
    isPublishing: publishMutation.isPending,
    publishError: publishMutation.isError
      ? apiErrorMessage(publishMutation.error, 'Erro ao publicar. Tente novamente.')
      : null,
    resetPublish: publishMutation.reset,
  }
}

export function useVersoes() {
  const query = useQuery({
    queryKey: methodKeys.versoes,
    queryFn: methodApi.listVersoes,
    retry: false,
  })
  return {
    versoes: query.data?.versoes ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? apiErrorMessage(query.error, 'Erro ao carregar as versões. Tente novamente.') : null,
    refetch: query.refetch,
  }
}

export function usePendencias() {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: methodKeys.pendencias,
    queryFn: methodApi.listPendencias,
    retry: false,
  })

  const answerMutation = useMutation({
    mutationFn: ({ codigo, resposta }: { codigo: string; resposta: string }) =>
      methodApi.answerPendencia(codigo, resposta),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: methodKeys.pendencias }),
  })

  return {
    pendencias: query.data?.pendencias ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? apiErrorMessage(query.error, 'Erro ao carregar as pendências. Tente novamente.') : null,
    refetch: query.refetch,
    answer: answerMutation.mutateAsync,
    answeringCodigo: answerMutation.isPending ? answerMutation.variables?.codigo ?? null : null,
  }
}

export function useSimular() {
  const mutation = useMutation({
    mutationFn: (request: SimularRequest) => methodApi.simular(request),
  })
  return {
    simular: mutation.mutate,
    simularAsync: mutation.mutateAsync,
    resultado: mutation.data ?? null,
    isSimulating: mutation.isPending,
    fieldErrors: mutation.isError ? apiFieldErrors(mutation.error) : null,
    errorMessage: mutation.isError ? apiErrorMessage(mutation.error, 'Erro ao simular. Tente novamente.') : null,
  }
}

export function useExemplos() {
  const mutation = useMutation({
    mutationFn: (params?: Params) => methodApi.exemplos(params),
  })
  return {
    carregar: mutation.mutate,
    exemplos: mutation.data?.exemplos ?? null,
    isLoading: mutation.isPending,
    errorMessage: mutation.isError ? apiErrorMessage(mutation.error, 'Erro ao rodar os exemplos. Tente novamente.') : null,
  }
}
