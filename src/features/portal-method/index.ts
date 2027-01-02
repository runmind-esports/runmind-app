// Components
export { MethodPage } from './components/MethodPage'

// Hooks
export { useMethod, useVersoes, usePendencias, useSimular, useExemplos, methodKeys } from './hooks/useMethod'

// Services
export { methodApi } from './services/methodApi'

// Types
export type {
  Grupo,
  TipoTreino,
  TipoSemana,
  StatusPlano,
  Ritmos,
  Perfil,
  Treino,
  Semana,
  Decisao,
  Params,
  ParamSpec,
  EscolhaSpec,
  MetodoResponse,
  EntradaSimulacao,
  SimularResponse,
  Exemplo,
  Pendencia,
  VersaoResumo,
} from './types/method.types'

// Utils
export { formatPace, parsePace } from './utils/format'
