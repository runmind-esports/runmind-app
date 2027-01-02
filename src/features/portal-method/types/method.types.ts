// Types for the trainer's method calculator ("Calculadora do treinador").
// Mirror runmid-api-calc/docs/calculadora-api.md exactly — that contract is
// the source of truth; keep field names and unions in sync with it.

import type { Grupo, Perfil, Semana } from '@/shared/types/calculadora.types'

export type {
  Grupo,
  TipoTreino,
  TipoSemana,
  StatusPlano,
  Ritmos,
  TipoPlano,
  Perfil,
  Treino,
  Decisao,
  Semana,
} from '@/shared/types/calculadora.types'

// ---------------------------------------------------------------------------
// Method params
// ---------------------------------------------------------------------------

export type Forte = 'limiar' | 'tiros_curtos' | 'tiros_longos'
export type DistanciaTeto = '5' | '10' | '21' | '42'

export interface FasesForte {
  fase1: Forte
  fase2: Forte
}

export interface Escolhas {
  forteUnicoIntermediario: Forte
  forteUnicoAvancado: Forte
  forteIniciante: Forte
  primeiroDeDois: Forte
  segundoDeDois4: FasesForte
  segundoDeDois5: FasesForte
  liberar21e42: boolean
  semanaLeveComecandoDoZero: boolean
  // "2/2" = 2 min running, 2 walking
  corridaCaminhadaPadrao: string
  // by workout order in the week
  corridaCaminhadaFase1: string[]
  corridaCaminhadaFase2: string[]
}

export interface Params {
  // key -> value; % stored as fraction (0.7 = 70%)
  valores: Record<string, number>
  // iniciante has no 21/42
  tetoVolume: Record<Grupo, Partial<Record<DistanciaTeto, number>>>
  escolhas: Escolhas
  // templates with {campos}
  textos: Record<string, string>
}

export type UnidadeParam =
  | 's/km'
  | 'multiplicador'
  | 'meses'
  | 'km/semana'
  | '%'
  | 'por semana'
  | 'min'
  | 'min/km'
  | '0 a 10'
  | 'dias'
  | 'semana'
  | 'repetições'

export type SituacaoParam = 'definido' | 'pendente' | 'proposta' | 'metodo'

export interface ParamSpec {
  key: string
  secao: string
  rotulo: string
  unidade: UnidadeParam
  padrao: number
  minimo: number
  maximo: number
  inteiro: boolean
  fonte: string
  situacao: SituacaoParam
  // "P7"
  pendencia?: string
}

export type TipoEscolha = 'forte' | 'booleano' | 'padrao_caminhada' | 'lista_caminhada'

export interface EscolhaSpec {
  // path inside escolhas, e.g. "segundoDeDois5.fase1"
  chave: string
  rotulo: string
  descricao: string
  pendencia?: string
  tipo: TipoEscolha
  opcoes?: { valor: string; rotulo: string }[]
}

export interface Secao {
  id: string
  rotulo: string
}

export interface TextoSpec {
  chave: string
  rotulo: string
  campos: string[]
}

export interface Regra {
  numero: number
  situacao: string
  decisao: string
}

export interface VersaoPublicada {
  versao: number
  params: Params
  nota: string
  autor: string
  publicadaEm: string
}

export interface Rascunho {
  params: Params
  atualizadoEm: string
  autor: string
}

export interface MetodoResponse {
  publicada: VersaoPublicada
  rascunho: Rascunho | null
  specs: ParamSpec[]
  secoes: Secao[]
  textos: TextoSpec[]
  escolhas: EscolhaSpec[]
  regras: Regra[]
  // spreadsheet values of 31/12
  padrao: Params
}

export interface SaveRascunhoResponse {
  rascunho: Rascunho
}

export interface PublicarResponse {
  publicada: VersaoPublicada
}

export interface VersaoResumo {
  versao: number
  nota: string
  autor: string
  publicadaEm: string
  planosAtivos: number
}

export interface VersoesResponse {
  versoes: VersaoResumo[]
}

// ---------------------------------------------------------------------------
// Simulator / examples
// ---------------------------------------------------------------------------

export type ObjetivoKm = 5 | 10 | 21 | 42

export interface EntradaSimulacao {
  teste3kmSegundos: number
  caminhouNoTeste: boolean
  volumeKmSemana: number
  mesesCorrendo: number
  diasDisponiveis: number
  maiorCorrida30dMin: number | null
  objetivoKm: ObjetivoKm
  sexo: string
  idade: number | null
}

export interface SimularRequest {
  entrada: EntradaSimulacao
  params?: Params
  comparar?: boolean
}

export interface SimularResponse {
  perfil: Perfil
  semanas: Semana[]
  comparacao?: { versao: number; perfil: Perfil; semanas: Semana[] }
}

export interface Exemplo {
  nome: string
  entrada: EntradaSimulacao
  grupo: Grupo
  atual: number[]
  proposta: number[]
  totalAtual: number
  totalProposta: number
}

export interface ExemplosResponse {
  exemplos: Exemplo[]
}

// ---------------------------------------------------------------------------
// Pending questions (P1–P15)
// ---------------------------------------------------------------------------

export interface Pendencia {
  codigo: string
  tema: string
  pergunta: string
  regraProvisoria: string
  resposta: string
  respondidoEm: string | null
  respondidoPor: string | null
  parametros: string[]
}

export interface PendenciasResponse {
  pendencias: Pendencia[]
}

// Validation error body (400 VALIDATION_FAILED)
export interface ApiValidationError {
  error: string
  code: string
  fields?: Record<string, string>
}
