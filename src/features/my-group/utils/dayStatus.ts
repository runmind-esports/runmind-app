import type { DiaTreino } from '../types/myGroup.types'
import { todayISODate } from './currentWeek'

// State of one plan day, same precedence as the app (WeekView.derive):
// concluído → pulado → parcial → extra → readaptado → a fazer.
export type DayStatus = 'a_fazer' | 'concluido' | 'pulado' | 'parcial' | 'extra' | 'readaptado'

export interface DayView {
  dia: DiaTreino
  index: number
  status: DayStatus
  today: boolean
  // Future workout still to do (rest days are never skipped).
  canSkip: boolean
}

export const DAY_STATUS_LABELS: Record<DayStatus, string> = {
  a_fazer: 'A fazer',
  concluido: 'Concluído',
  pulado: 'Pulado',
  parcial: 'Parcial',
  extra: 'Treino extra',
  readaptado: 'Readaptado',
}

function statusOf(d: DiaTreino): DayStatus {
  if (d.concluido) return 'concluido'
  if (d.pulado) return 'pulado'
  if (d.parcial) return 'parcial'
  if (d.extra) return 'extra'
  if (d.ajustadoMotivo) return 'readaptado'
  return 'a_fazer'
}

export function deriveDays(dias: DiaTreino[]): DayView[] {
  const today = todayISODate()
  return dias.map((dia, index) => {
    const status = statusOf(dia)
    return {
      dia,
      index,
      status,
      today: dia.data === today,
      canSkip: status === 'a_fazer' && dia.tipo !== 'descanso' && Boolean(dia.data && dia.data > today),
    }
  })
}

// "5.1" / "5,1 km" / "6-8 km" → 5.1 (first number); null for none.
export function kmValue(km: string | undefined): number | null {
  const m = (km ?? '').match(/\d+(?:[.,]\d+)?/)
  return m ? Number(m[0].replace(',', '.')) : null
}

export function formatKmNumber(km: number): string {
  return km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

// "5,1 km" for a number, the server text otherwise, "—" when empty.
export function kmLabel(km: string | undefined): string {
  const v = kmValue(km)
  if (v === null) return (km ?? '').trim() || '—'
  return /^\s*\d+(?:[.,]\d+)?\s*$/.test(km ?? '') ? `${formatKmNumber(v)} km` : (km ?? '').trim()
}

// The detail under a day's state: "6,1 de 8 km", "Ritmo abaixo do
// planejado", "Treino extra · 5 km" or "Feito na sex.".
export function dayStatusDetail(v: DayView): string | null {
  const d = v.dia
  switch (v.status) {
    case 'concluido': {
      if (!d.realizadoEm) return null
      const date = new Date(`${d.realizadoEm}T12:00:00`)
      const weekday = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
      return `${date.getDay() === 0 || date.getDay() === 6 ? 'Feito no' : 'Feito na'} ${weekday}`
    }
    case 'parcial': {
      if (d.parcialMotivo === 'ritmo') return 'Ritmo abaixo do planejado'
      const done = kmValue(d.realizadoKm)
      const planned = kmValue(d.km)
      return done !== null && planned !== null ? `${formatKmNumber(done)} de ${formatKmNumber(planned)} km` : null
    }
    case 'extra': {
      const km = kmValue(d.extraKm)
      return km !== null ? `Treino extra · ${formatKmNumber(km)} km` : null
    }
    default:
      return null
  }
}
