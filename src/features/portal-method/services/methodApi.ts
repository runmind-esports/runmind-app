import { portalApiClient } from '@/shared/lib/apiClient'
import type {
  ExemplosResponse,
  MetodoResponse,
  Params,
  Pendencia,
  PendenciasResponse,
  PublicarResponse,
  SaveRascunhoResponse,
  SimularRequest,
  SimularResponse,
  VersoesResponse,
} from '../types/method.types'

// Trainer-role endpoints of the method calculator. Uses the portal client
// (portal JWT with role `trainer`), same as the rest of /portal/trainer.
export const methodApi = {
  /** GET /api/v1/trainer/metodo */
  async getMetodo(): Promise<MetodoResponse> {
    const { data } = await portalApiClient.get<MetodoResponse>('/api/v1/trainer/metodo')
    return data
  },

  /** PUT /api/v1/trainer/metodo/rascunho — full params, validated server-side */
  async saveRascunho(params: Params): Promise<SaveRascunhoResponse> {
    const { data } = await portalApiClient.put<SaveRascunhoResponse>('/api/v1/trainer/metodo/rascunho', { params })
    return data
  },

  /** DELETE /api/v1/trainer/metodo/rascunho — 204 */
  async discardRascunho(): Promise<void> {
    await portalApiClient.delete('/api/v1/trainer/metodo/rascunho')
  },

  /** POST /api/v1/trainer/metodo/publicar — 409 when there is no draft */
  async publicar(nota: string): Promise<PublicarResponse> {
    const { data } = await portalApiClient.post<PublicarResponse>('/api/v1/trainer/metodo/publicar', { nota })
    return data
  },

  /** GET /api/v1/trainer/metodo/versoes */
  async listVersoes(): Promise<VersoesResponse> {
    const { data } = await portalApiClient.get<VersoesResponse>('/api/v1/trainer/metodo/versoes')
    return data
  },

  /** POST /api/v1/trainer/metodo/simular */
  async simular(request: SimularRequest): Promise<SimularResponse> {
    const { data } = await portalApiClient.post<SimularResponse>('/api/v1/trainer/metodo/simular', request)
    return data
  },

  /** POST /api/v1/trainer/metodo/exemplos */
  async exemplos(params?: Params): Promise<ExemplosResponse> {
    const { data } = await portalApiClient.post<ExemplosResponse>(
      '/api/v1/trainer/metodo/exemplos',
      params ? { params } : {}
    )
    return data
  },

  /** GET /api/v1/trainer/metodo/pendencias */
  async listPendencias(): Promise<PendenciasResponse> {
    const { data } = await portalApiClient.get<PendenciasResponse>('/api/v1/trainer/metodo/pendencias')
    return data
  },

  /** PUT /api/v1/trainer/metodo/pendencias/:codigo */
  async answerPendencia(codigo: string, resposta: string): Promise<Pendencia | null> {
    const { data } = await portalApiClient.put<Pendencia | null>(
      `/api/v1/trainer/metodo/pendencias/${encodeURIComponent(codigo)}`,
      { resposta }
    )
    return data ?? null
  },
}
