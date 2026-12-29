export const HOW_IT_WORKS_STEPS = [
  {
    title: 'Conecte seus dados',
    description: 'Strava ou Garmin. O histórico vem junto, sem digitar nada.',
  },
  {
    title: 'Conte seu objetivo',
    description: 'Você entra no grupo do seu nível e da sua distância, com o plano feito pelo treinador.',
  },
  {
    title: 'Corra e ajuste',
    description: 'Nos planos Amador e Elite, cada treino concluído ajusta a semana seguinte à sua evolução.',
  },
]

export type BillingPeriod = 'monthly' | 'semestral' | 'yearly'

export interface PlanPrice {
  perMonth: string
  billing: string
}

export type PlanName = 'Iniciante' | 'Amador' | 'Elite'

export type PlanPrices = Record<PlanName, Record<BillingPeriod, PlanPrice>>

export interface LandingPlan {
  name: PlanName
  description: string
  limits: string
}

export const BILLING_PERIODS: { value: BillingPeriod; label: string; billing: string }[] = [
  { value: 'monthly', label: 'Mensal', billing: 'Cobrado todo mês' },
  { value: 'semestral', label: 'Semestral', billing: 'Cobrado a cada semestre' },
  { value: 'yearly', label: 'Anual', billing: 'Cobrado uma vez por ano' },
]

export const LANDING_PLANS: LandingPlan[] = [
  {
    name: 'Iniciante',
    description:
      'Para começar e manter a constância. Plano semanal do Método Runmind, de 5 a 42 km, e treinador virtual no WhatsApp.',
    limits: '20 RunPoints por dia, conversa por texto',
  },
  {
    name: 'Amador',
    description: 'Para evoluir a cada treino. Tudo do Iniciante, e cada corrida concluída ajusta a sua semana seguinte.',
    limits: '100 RunPoints por dia, suporte por áudio em breve',
  },
  {
    name: 'Elite',
    description:
      'Para preparar provas com estratégia. Tudo do Amador, calendário com até 3 provas-alvo, ritmo planejado para cada uma e atendimento com prioridade.',
    limits: '300 RunPoints por dia, suporte por áudio em breve',
  },
]
