import type { Escolhas, Params } from '../types/method.types'

export function cloneParams(p: Params): Params {
  return JSON.parse(JSON.stringify(p)) as Params
}

// Structural equality good enough for params (plain JSON data).
export function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

type EscolhaValue = string | boolean | string[] | undefined

// Reads an `escolhas` entry by its dotted path ("segundoDeDois5.fase1").
export function getEscolha(escolhas: Escolhas | undefined, path: string): EscolhaValue {
  if (!escolhas) return undefined
  let cur: unknown = escolhas
  for (const part of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined
    cur = (cur as Record<string, unknown>)[part]
  }
  return cur as EscolhaValue
}

// Immutable write of an `escolhas` entry by dotted path.
export function setEscolha(escolhas: Escolhas, path: string, value: EscolhaValue): Escolhas {
  const parts = path.split('.')
  const root = JSON.parse(JSON.stringify(escolhas)) as Record<string, unknown>
  let cur = root
  for (let i = 0; i < parts.length - 1; i++) {
    const next = cur[parts[i]]
    if (next === null || typeof next !== 'object') cur[parts[i]] = {}
    cur = cur[parts[i]] as Record<string, unknown>
  }
  cur[parts[parts.length - 1]] = value
  return root as unknown as Escolhas
}

// "2/1" = 2 min running, 1 walking. Accepts decimals ("1.5/1").
export const WALK_RUN_PATTERN = /^\d+([.,]\d+)?\/\d+([.,]\d+)?$/

// The contract names validation fields as "<campo>" (and "params.<campo>"
// for simular) without pinning the exact path of each params entry. Look up
// an error by every plausible spelling: with/without "params." and
// "valores."/"escolhas."/"textos."/"tetoVolume." prefixes.
export function findFieldError(fields: Record<string, string> | null, candidates: string[]): string | null {
  if (!fields) return null
  for (const c of candidates) {
    for (const key of [c, `params.${c}`]) {
      if (fields[key]) return fields[key]
    }
  }
  return null
}

export function valorCandidates(key: string): string[] {
  return [`valores.${key}`, key]
}

export function tetoCandidates(grupo: string, dist: string): string[] {
  return [`tetoVolume.${grupo}.${dist}`, `tetoVolume.${grupo}`, 'tetoVolume']
}

export function escolhaCandidates(path: string): string[] {
  return [`escolhas.${path}`, path]
}

export function textoCandidates(chave: string): string[] {
  return [`textos.${chave}`, chave]
}
