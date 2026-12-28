// Maps the onboarding goal question's stable answer key to the race
// distance the Portal do Treinador's classification (FR2) groups
// corredores by. Both the "run X" and "improve time at X" goal variants
// share the same target distance.
//
// Shared between useOnboarding's initial submit and the "complete seu
// teste de 3km" retry flow (useRetryTeste3km) — both need to derive
// distanciaObjetivo from a goal, but only the initial submit has it as a
// live form answer; the retry flow re-derives it from the already-saved
// profile's `goals[0]`.
export const GOAL_TO_DISTANCIA: Record<string, string> = {
  run5k: '5km',
  improve5k: '5km',
  run10k: '10km',
  improve10k: '10km',
  run21k: '21km',
  improve21k: '21km',
  run42k: '42km',
  improve42k: '42km',
}

export function distanciaFromGoal(goal: string | undefined | null): string {
  if (!goal) return ''
  return GOAL_TO_DISTANCIA[goal] ?? ''
}
