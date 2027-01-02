// Helpers for the runner's individual plan screens.

// "2027-01-04" → "04/01" (parsed as a local date so UTC never shifts it).
export function formatDayMonth(isoDate: string | undefined | null): string {
  if (!isoDate) return ''
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return m ? `${m[3]}/${m[2]}` : isoDate
}

export function formatKm(km: number): string {
  return (Math.round(km * 10) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

// `faltando` keys are not enumerated by the contract (example:
// ["teste3km", "objetivo", "diasDisponiveis"]). Accept the short names and
// the request-field names for each piece of data.
const FALTANDO_ALIASES: Record<string, string[]> = {
  teste3km: ['teste3km', 'teste3kmSegundos'],
  objetivo: ['objetivo', 'objetivoKm'],
  volume: ['volume', 'volumeKmSemana'],
  meses: ['meses', 'mesesCorrendo'],
  dias: ['dias', 'diasDisponiveis'],
  caminhou: ['caminhou', 'caminhouNoTeste'],
  maiorCorrida: ['maiorCorrida', 'maiorCorrida30dMin'],
}

export type FaltandoCampo = keyof typeof FALTANDO_ALIASES

export function isFaltando(faltando: string[] | null | undefined, campo: FaltandoCampo): boolean {
  if (!faltando) return false
  return FALTANDO_ALIASES[campo].some((alias) => faltando.includes(alias))
}
