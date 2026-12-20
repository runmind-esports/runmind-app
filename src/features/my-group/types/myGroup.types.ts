export interface DiaTreino {
  tipo: string
  titulo: string
  descricao: string
  km: string
  // Populated only in the corredor-facing "meu grupo" response — never
  // on the trainer-facing (shared) plano-dias.
  data?: string
  concluido?: boolean
  pulado?: boolean
  ajustadoMotivo?: string
}

export interface SemanaTreino {
  numero: number
  dias: DiaTreino[]
}

export interface GrupoInfo {
  id: string
  nivel: string
  distancia: string
  status: string
  planoBase: string
  planoDias?: SemanaTreino[]
}

export interface MyGroupResponse {
  grupo: GrupoInfo
  origem: 'automatica' | 'manual'
  classificadoEm: string
}
