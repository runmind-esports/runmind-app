export type Nivel = 'inicio' | 'base' | 'estruturado'
export type Distancia = '5km' | '10km' | '21km' | '42km'
export type GrupoStatus = 'pendente' | 'aprovado'

export interface Grupo {
  id: string
  nivel: Nivel
  distancia: Distancia
  status: GrupoStatus
  planoBase: string
  // Only populated by GET /trainer/groups (the Grupos table) — absent
  // (undefined) on GroupDetail, which never computes it.
  corredoresCount?: number
}

export interface AtribuicaoManual {
  id: string
  corredorId: string
  grupoId: string
  criadoEm: string
}

export interface ClassificationSummary {
  corredorId: string
  metodo: string
  criadoEm: string
}

export interface GroupDetail {
  grupo: Grupo
  manual: AtribuicaoManual[]
  automatic: ClassificationSummary[]
}

export type ClassificationStatus = 'sucesso' | 'falha'

export interface Classification {
  id: string
  corredorId: string
  grupoId?: string
  metodo: string
  status: ClassificationStatus
  criadoEm: string
  zonaPaces?: Record<string, number>
}

export type TriageStatus = 'aguardando_laudo' | 'liberado' | 'restrito'

export interface TriageCase {
  id: string
  corredorId: string
  sinal: string
  status: TriageStatus
  laudoUrl?: string
  criadoEm: string
}

export type Urgencia = 'alta' | 'media' | 'baixa'
export type Origem = 'classificacao' | 'plano' | 'triagem'

export interface ExceptionItem {
  origem: Origem
  referenceId: string
  grupoId?: string
  urgencia: Urgencia
  descricao: string
}

export interface ExceptionsSummary {
  total: number
  countsByUrgencia: Record<Urgencia, number>
  items: ExceptionItem[]
}

export interface ExceptionsFiltro {
  urgencia?: Urgencia
  grupoId?: string
}
