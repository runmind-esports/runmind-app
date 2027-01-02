import type { Choices, Params } from '../types/method.types'

export function cloneParams(p: Params): Params {
  return JSON.parse(JSON.stringify(p)) as Params
}

// Structural equality good enough for params (plain JSON data).
export function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

type ChoiceValue = string | boolean | string[] | undefined

// Reads a `choices` entry by its dotted path ("secondOfTwo5.phase1").
export function getChoice(choices: Choices | undefined, path: string): ChoiceValue {
  if (!choices) return undefined
  let cur: unknown = choices
  for (const part of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined
    cur = (cur as Record<string, unknown>)[part]
  }
  return cur as ChoiceValue
}

// Immutable write of a `choices` entry by dotted path.
export function setChoice(choices: Choices, path: string, value: ChoiceValue): Choices {
  const parts = path.split('.')
  const root = JSON.parse(JSON.stringify(choices)) as Record<string, unknown>
  let cur = root
  for (let i = 0; i < parts.length - 1; i++) {
    const next = cur[parts[i]]
    if (next === null || typeof next !== 'object') cur[parts[i]] = {}
    cur = cur[parts[i]] as Record<string, unknown>
  }
  cur[parts[parts.length - 1]] = value
  return root as unknown as Choices
}

// "2/1" = 2 min running, 1 walking. Accepts decimals ("1.5/1").
export const RUN_WALK_PATTERN = /^\d+([.,]\d+)?\/\d+([.,]\d+)?$/

// Validation field paths (calculator-api.md): param keys ("threshold"),
// "volumeCaps.<group>.<km>", "choices.<path>", "texts.<key>", all prefixed
// with "params." on simulate/examples. Look up an error by each spelling.
export function findFieldError(fields: Record<string, string> | null, candidates: string[]): string | null {
  if (!fields) return null
  for (const c of candidates) {
    for (const key of [c, `params.${c}`]) {
      if (fields[key]) return fields[key]
    }
  }
  return null
}

export function valueCandidates(key: string): string[] {
  return [key, `values.${key}`]
}

export function capCandidates(group: string, distance: string): string[] {
  return [`volumeCaps.${group}.${distance}`, `volumeCaps.${group}`, 'volumeCaps']
}

export function choiceCandidates(path: string): string[] {
  return [`choices.${path}`, path]
}

export function textCandidates(key: string): string[] {
  return [`texts.${key}`, key]
}
