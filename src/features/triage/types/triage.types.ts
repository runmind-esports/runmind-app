export type TriageStatus = 'aguardando_laudo' | 'liberado' | 'restrito'

export interface TriageCase {
  id: string
  corredorId: string
  sinal: string
  status: TriageStatus
  laudoUrl?: string
  criadoEm: string
}
