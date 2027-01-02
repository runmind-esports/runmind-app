// Core types of the method calculator ("Calculadora do treinador") shared
// by the trainer portal (features/portal-method) and the runner's plan
// (features/my-group). Mirror runmid-api-calc/docs/calculadora-api.md
// exactly; that contract is the source of truth.

export type Grupo = 'iniciante' | 'intermediario' | 'avancado'

export type TipoTreino =
  | 'leve'
  | 'leve_aceleracoes'
  | 'longao'
  | 'limiar'
  | 'tiros_curtos'
  | 'tiros_longos'
  | 'corrida_caminhada'

export type TipoSemana =
  | 'progressiva'
  | 'leve'
  | 'mesma_carga'
  | 'reducao_final'
  | 'ultima'
  | 'ajustada'
  | 'repetida'
  | 'suspensa'

export type StatusPlano = 'sem_dados' | 'ativo' | 'suspenso' | 'novo_teste' | 'enviar_ao_treinador' | 'concluido'

export interface Ritmos {
  teste: { segKm: number; texto: string }
  leve: { rapidoSegKm: number; lentoSegKm: number; texto: string }
  limiar: { segKm: number; texto: string }
  tirosLongos: { segKm: number; texto: string }
  // texto "não usar" for iniciante
  supramaxima: { rapidoSegKm: number; lentoSegKm: number; texto: string }
  // walked during the test: trains by effort
  porEsforco: boolean
}

export type TipoPlano = 'ciclo_12_semanas' | 'primeiro_ciclo_10km' | 'plano_proprio'

export interface Perfil {
  grupo: Grupo
  grupoRotulo: string
  grupoTeste: Grupo
  grupoHistorico: Grupo
  indice: number
  ritmos: Ritmos
  plano: { tipo: TipoPlano; distanciaCicloKm: number; texto: string }
  comecandoDoZero: boolean
  corridaCaminhada: boolean
  maxSessoes: number
  tetoVolumeMin: number
}

export interface Treino {
  ordem: number
  tipo: TipoTreino
  titulo: string
  minutos: number
  km: number
  comoFazer: string
  forte: boolean
}

export interface Decisao {
  semana: number
  regra: number
  situacao: string
  texto: string
  volumeMin: number
  fortesLiberados: boolean
  abrirTriagem: boolean
  pedeNovoTeste: boolean
  procurarAtendimento: boolean
}

export interface Semana {
  numero: number
  // YYYY-MM-DD, monday; absent in simular responses
  inicio?: string
  // sunday; absent in simular responses
  fim?: string
  ciclo: number
  cicloSemana: number
  tipo: TipoSemana
  rotulo: string
  volumeMin: number
  km: number
  sessoes: number
  longaoMin: number
  treinosFortes: number
  treinos: Treino[]
  // absent in simular responses
  atual?: boolean
  decisao?: Decisao
}
