import { AxiosError } from 'axios'
import type { Grupo, ParamSpec, TipoSemana, TipoTreino, UnidadeParam } from '../types/method.types'

// Rounds away float noise (0.7 * 100 = 70.00000000000001).
function tidy(n: number, decimals = 4): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

// "5:55" from 355 seconds. Negative/NaN render as "—".
export function formatPace(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '—'
  const total = Math.round(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// Parses "m:ss" (or "m:s") into seconds. Returns null when invalid.
export function parsePace(text: string): number | null {
  const match = text.trim().match(/^(\d{1,3}):([0-5]?\d)$/)
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

// "16:30" → 990; accepts the same m:ss shape as parsePace.
export const parseDuration = parsePace
export const formatDuration = formatPace

// Stored value → what the trainer sees/edits in the input.
export function toDisplay(value: number, unidade: UnidadeParam): string {
  if (!Number.isFinite(value)) return ''
  if (unidade === 's/km') return formatPace(value)
  if (unidade === '%') return String(tidy(value * 100, 2)).replace('.', ',')
  return String(tidy(value)).replace('.', ',')
}

// What the trainer typed → stored value. Returns an error message (pt-BR)
// when the text can't be parsed; range validation is the backend's job,
// but integers are checked here so the row can show it right away.
export function fromDisplay(text: string, spec: Pick<ParamSpec, 'unidade' | 'inteiro'>): { value: number } | { error: string } {
  const trimmed = text.trim()
  if (trimmed === '') return { error: 'Informe um valor.' }
  if (spec.unidade === 's/km') {
    const secs = parsePace(trimmed)
    if (secs === null) return { error: 'Use o formato m:ss (ex.: 5:55).' }
    return { value: secs }
  }
  const n = Number(trimmed.replace(',', '.'))
  if (!Number.isFinite(n)) return { error: 'Valor inválido.' }
  const value = spec.unidade === '%' ? tidy(n / 100, 6) : n
  if (spec.inteiro && !Number.isInteger(value)) return { error: 'Use um número inteiro.' }
  return { value }
}

// Unit suffix shown next to the input. '%' values are edited as percents,
// s/km as m:ss — the suffix stays the same as the contract's unidade.
export function unitLabel(unidade: UnidadeParam): string {
  if (unidade === 's/km') return 'min/km'
  if (unidade === 'multiplicador') return '×'
  return unidade
}

export function formatRange(spec: ParamSpec): string {
  return `${toDisplay(spec.minimo, spec.unidade)} a ${toDisplay(spec.maximo, spec.unidade)}`
}

export function formatKm(km: number): string {
  return tidy(km, 1).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

export function formatNumber(n: number, digits = 1): string {
  return tidy(n, digits).toLocaleString('pt-BR', { maximumFractionDigits: digits })
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '—'
  // YYYY-MM-DD: parse as local date to avoid UTC shifting the day.
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) return `${m[3]}/${m[2]}`
  const d = new Date(isoDate)
  if (Number.isNaN(d.getTime())) return isoDate
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export const GRUPO_LABELS: Record<Grupo, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
}

export const TIPO_SEMANA_LABELS: Record<TipoSemana, string> = {
  progressiva: 'Progressiva',
  leve: 'Leve',
  mesma_carga: 'Mesma carga',
  reducao_final: 'Redução final',
  ultima: 'Última',
  ajustada: 'Ajustada',
  repetida: 'Repetida',
  suspensa: 'Suspensa',
}

export const TIPO_TREINO_LABELS: Record<TipoTreino, string> = {
  leve: 'Leve',
  leve_aceleracoes: 'Leve com acelerações',
  longao: 'Longão',
  limiar: 'Limiar',
  tiros_curtos: 'Tiros curtos',
  tiros_longos: 'Tiros longos',
  corrida_caminhada: 'Corrida e caminhada',
}

// Extracts the API's `{ error }` message, falling back to a pt-BR default.
export function apiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && typeof err.response?.data?.error === 'string') {
    return err.response.data.error
  }
  return fallback
}

// Extracts `fields` from a 400 VALIDATION_FAILED response, or null.
export function apiFieldErrors(err: unknown): Record<string, string> | null {
  if (err instanceof AxiosError && err.response?.status === 400) {
    const fields = err.response.data?.fields
    if (fields && typeof fields === 'object') return fields as Record<string, string>
  }
  return null
}
