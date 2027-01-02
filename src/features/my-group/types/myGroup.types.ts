export interface DiaTreino {
  tipo: string
  titulo: string
  descricao: string
  km: string
  // Planned duration in minutes, filled by the method calculator (the
  // backend also puts the workout's "como fazer" in `descricao`). Absent
  // on older plans.
  minutes?: number
  // Populated only in the corredor-facing "meu grupo" response — never
  // on the trainer-facing (shared) plano-dias.
  data?: string
  concluido?: boolean
  pulado?: boolean
  ajustadoMotivo?: string
  // Pre-adjustment plan — present only when an OverrideReduzido actually
  // overwrote tipo/titulo/descricao/km above, so the UI can show
  // planejado vs. ajustado vs. feito instead of just the end result.
  planejadoTipo?: string
  planejadoTitulo?: string
  planejadoDescricao?: string
  planejadoKm?: string
  // Run short of the plan; parcialMotivo is "distancia" or "ritmo".
  parcial?: boolean
  parcialMotivo?: string
  // Km actually run, and the ISO date it was run when not the planned day.
  realizadoKm?: string
  realizadoEm?: string
  // A rest day on which the runner ran anyway, extraKm km.
  extra?: boolean
  extraKm?: string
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
