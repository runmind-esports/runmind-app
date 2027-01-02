// Runner-facing individual plan (GET /api/v1/corredor/plano and friends).
// Mirrors runmid-api-calc/docs/calculadora-api.md, section "Corredor".
import type { Perfil, Semana, StatusPlano } from '@/shared/types/calculadora.types'

export type {
  Grupo,
  Perfil,
  Ritmos,
  Semana,
  StatusPlano,
  Treino,
  Decisao,
  TipoTreino,
} from '@/shared/types/calculadora.types'

export interface CheckinInfo {
  semana: number
  pendente: boolean
  // YYYY-MM-DD
  prazo: string
}

export interface PlanoResponse {
  status: StatusPlano
  // e.g. ["teste3km", "objetivo", "diasDisponiveis"]
  faltando: string[]
  metodoVersao: number
  inicio: string
  // 0 before the start; > total after the end
  semanaAtual: number
  totalSemanas: number
  // Not guaranteed while status is sem_dados (no profile can be computed yet)
  perfil?: Perfil | null
  semanas?: Semana[] | null
  checkin?: CheckinInfo | null
  // text for the runner when status != ativo
  mensagem?: string
}

// PUT /api/v1/corredor/plano/dados — every field optional; only what is
// sent gets updated.
export interface PlanoDadosRequest {
  // 7 to 60 min
  teste3kmSegundos?: number
  caminhouNoTeste?: boolean
  // null = "não sei"
  maiorCorrida30dMin?: number | null
  volumeKmSemana?: number
  mesesCorrendo?: number
  objetivoKm?: 5 | 10 | 21 | 42
}

// POST /api/v1/corredor/plano/checkin
export interface CheckinRequest {
  semana?: number
  dorMax: number
  dorMudouOuPersistiu: boolean
  esforcoAcima: boolean
  sinalAlarme: boolean
  treinosFeitos?: number
  // up to 500 chars
  observacao?: string
}

export interface CheckinResponse {
  semana: number
  registrado: boolean
  triagemAberta: boolean
  mensagem: string
}
