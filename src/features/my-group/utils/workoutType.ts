// Visual mapping for the AI-generated schedule's `tipo` field (chat-agent's
// schedule_generator.go emits exactly these 5 Portuguese keys). Colors are
// the brand's workout-type palette — fixed across light/dark theme, like
// the semantic colors in a running watch's app.
export const TYPE_META: Record<string, { color: string; wash: string; label: string }> = {
  descanso: { color: '#A8ADBE', wash: 'rgba(168,173,190,0.12)', label: 'Descanso' },
  facil: { color: '#00DB4D', wash: 'rgba(0,219,77,0.12)', label: 'Corrida fácil' },
  qualidade: { color: '#F59E0B', wash: 'rgba(245,158,11,0.12)', label: 'Treino de qualidade' },
  longao: { color: '#3B82F6', wash: 'rgba(59,130,246,0.12)', label: 'Longão' },
  prova: { color: '#E11D48', wash: 'rgba(225,29,72,0.1)', label: 'Prova' },
}

const FALLBACK_META = { color: '#A8ADBE', wash: 'rgba(168,173,190,0.12)', label: 'Treino' }

export function typeMeta(tipo: string) {
  return TYPE_META[tipo] ?? FALLBACK_META
}

export const DOW = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM']
