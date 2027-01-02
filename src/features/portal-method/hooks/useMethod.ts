'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { methodApi } from '../services/methodApi'
import { apiErrorMessage, apiFieldErrors } from '../utils/format'
import type { MethodResponse, Params, SimulateRequest } from '../types/method.types'

export const methodKeys = {
  method: ['portal', 'trainer', 'method'] as const,
  versions: ['portal', 'trainer', 'method', 'versions'] as const,
  pendingQuestions: ['portal', 'trainer', 'method', 'pending-questions'] as const,
}

// useMethod backs the "Método" section: the published version, the single
// draft, the spec catalog, and the draft lifecycle (save / discard /
// publish). Local edits live in the page component, not here.
export function useMethod() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: methodKeys.method,
    queryFn: methodApi.getMethod,
    retry: false,
  })

  const saveMutation = useMutation({
    mutationFn: (params: Params) => methodApi.saveDraft(params),
    onSuccess: ({ draft }) => {
      queryClient.setQueryData<MethodResponse>(methodKeys.method, (prev) => (prev ? { ...prev, draft } : prev))
    },
  })

  const discardMutation = useMutation({
    mutationFn: () => methodApi.discardDraft(),
    onSuccess: () => {
      queryClient.setQueryData<MethodResponse>(methodKeys.method, (prev) => (prev ? { ...prev, draft: null } : prev))
    },
  })

  const publishMutation = useMutation({
    mutationFn: (note: string) => methodApi.publish(note),
    onSuccess: ({ published }) => {
      queryClient.setQueryData<MethodResponse>(methodKeys.method, (prev) =>
        prev ? { ...prev, published, draft: null } : prev
      )
      queryClient.invalidateQueries({ queryKey: methodKeys.method })
      queryClient.invalidateQueries({ queryKey: methodKeys.versions })
    },
  })

  return {
    method: query.data ?? null,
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

export function useVersions() {
  const query = useQuery({
    queryKey: methodKeys.versions,
    queryFn: methodApi.listVersions,
    retry: false,
  })
  return {
    versions: query.data?.versions ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? apiErrorMessage(query.error, 'Erro ao carregar as versões. Tente novamente.') : null,
    refetch: query.refetch,
  }
}

export function usePendingQuestions() {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: methodKeys.pendingQuestions,
    queryFn: methodApi.listPendingQuestions,
    retry: false,
  })

  const answerMutation = useMutation({
    mutationFn: ({ code, answer }: { code: string; answer: string }) =>
      methodApi.answerPendingQuestion(code, answer),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: methodKeys.pendingQuestions }),
  })

  return {
    pendingQuestions: query.data?.pendingQuestions ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? apiErrorMessage(query.error, 'Erro ao carregar as pendências. Tente novamente.') : null,
    refetch: query.refetch,
    answer: answerMutation.mutateAsync,
    answeringCode: answerMutation.isPending ? answerMutation.variables?.code ?? null : null,
  }
}

export function useSimulate() {
  const mutation = useMutation({
    mutationFn: (request: SimulateRequest) => methodApi.simulate(request),
  })
  return {
    simulate: mutation.mutate,
    simulateAsync: mutation.mutateAsync,
    result: mutation.data ?? null,
    isSimulating: mutation.isPending,
    fieldErrors: mutation.isError ? apiFieldErrors(mutation.error) : null,
    errorMessage: mutation.isError ? apiErrorMessage(mutation.error, 'Erro ao simular. Tente novamente.') : null,
  }
}

export function useExamples() {
  const mutation = useMutation({
    mutationFn: (params?: Params) => methodApi.examples(params),
  })
  return {
    load: mutation.mutate,
    examples: mutation.data?.examples ?? null,
    isLoading: mutation.isPending,
    errorMessage: mutation.isError ? apiErrorMessage(mutation.error, 'Erro ao rodar os exemplos. Tente novamente.') : null,
  }
}
