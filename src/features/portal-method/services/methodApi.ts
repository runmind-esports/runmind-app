import { portalApiClient } from '@/shared/lib/apiClient'
import type {
  ExamplesResponse,
  MethodResponse,
  Params,
  PendingQuestion,
  PendingQuestionsResponse,
  PublishResponse,
  SaveDraftResponse,
  SimulateRequest,
  SimulateResponse,
  VersionsResponse,
} from '../types/method.types'

const BASE = '/api/v1/trainer/method'

// Trainer-role endpoints of the method calculator. Uses the portal client
// (portal JWT with role `trainer`), same as the rest of /portal/trainer.
export const methodApi = {
  /** GET /api/v1/trainer/method */
  async getMethod(): Promise<MethodResponse> {
    const { data } = await portalApiClient.get<MethodResponse>(BASE)
    return data
  },

  /** PUT /api/v1/trainer/method/draft — full params, validated server-side */
  async saveDraft(params: Params): Promise<SaveDraftResponse> {
    const { data } = await portalApiClient.put<SaveDraftResponse>(`${BASE}/draft`, { params })
    return data
  },

  /** DELETE /api/v1/trainer/method/draft — 204 */
  async discardDraft(): Promise<void> {
    await portalApiClient.delete(`${BASE}/draft`)
  },

  /** POST /api/v1/trainer/method/publish — 409 NO_DRAFT when there is no draft */
  async publish(note: string): Promise<PublishResponse> {
    const { data } = await portalApiClient.post<PublishResponse>(`${BASE}/publish`, { note })
    return data
  },

  /** GET /api/v1/trainer/method/versions */
  async listVersions(): Promise<VersionsResponse> {
    const { data } = await portalApiClient.get<VersionsResponse>(`${BASE}/versions`)
    return data
  },

  /** POST /api/v1/trainer/method/simulate */
  async simulate(request: SimulateRequest): Promise<SimulateResponse> {
    const { data } = await portalApiClient.post<SimulateResponse>(`${BASE}/simulate`, request)
    return data
  },

  /** POST /api/v1/trainer/method/examples */
  async examples(params?: Params): Promise<ExamplesResponse> {
    const { data } = await portalApiClient.post<ExamplesResponse>(
      `${BASE}/examples`,
      params ? { params } : {},
    )
    return data
  },

  /** GET /api/v1/trainer/method/pending-questions */
  async listPendingQuestions(): Promise<PendingQuestionsResponse> {
    const { data } = await portalApiClient.get<PendingQuestionsResponse>(`${BASE}/pending-questions`)
    return data
  },

  /** PUT /api/v1/trainer/method/pending-questions/:code */
  async answerPendingQuestion(code: string, answer: string): Promise<PendingQuestion | null> {
    const { data } = await portalApiClient.put<PendingQuestion | null>(
      `${BASE}/pending-questions/${encodeURIComponent(code)}`,
      { answer },
    )
    return data ?? null
  },
}
