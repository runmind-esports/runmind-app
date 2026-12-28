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

export interface LandingPlan {
  name: string
  description: string
  limits: string
  prices: Record<BillingPeriod, PlanPrice>
  isInDevelopment?: boolean
}

export const BILLING_PERIODS: { value: BillingPeriod; label: string }[] = [
  { value: 'monthly', label: 'Mensal' },
  { value: 'semestral', label: 'Semestral' },
  { value: 'yearly', label: 'Anual' },
]

export const LANDING_PLANS: LandingPlan[] = [
  {
    name: 'Iniciante',
    description:
      'Para começar e manter a constância. Plano semanal do Método Runmind, de 5 a 42 km, e treinador virtual no WhatsApp.',
    limits: '20 RunPoints por dia, conversa por texto',
    prices: {
      monthly: { perMonth: 'R$ 19,90', billing: 'Cobrado todo mês' },
      semestral: { perMonth: 'R$ 16,65', billing: 'R$ 99,90 por semestre, 16% a menos' },
      yearly: { perMonth: 'R$ 14,90', billing: 'R$ 178,80 por ano, 25% a menos' },
    },
  },
  {
    name: 'Amador',
    description: 'Para evoluir a cada treino. Tudo do Iniciante, e cada corrida concluída ajusta a sua semana seguinte.',
    limits: '100 RunPoints por dia e suporte por áudio',
    prices: {
      monthly: { perMonth: 'R$ 39,90', billing: 'Cobrado todo mês' },
      semestral: { perMonth: 'R$ 29,90', billing: 'R$ 179,40 por semestre, 25% a menos' },
      yearly: { perMonth: 'R$ 19,90', billing: 'R$ 238,80 por ano, 50% a menos' },
    },
  },
  {
    name: 'Elite',
    description:
      'Para preparar provas com estratégia. Tudo do Amador, calendário com até 3 provas-alvo, ritmo planejado para cada uma e atendimento com prioridade.',
    limits: '300 RunPoints por dia e suporte por áudio',
    prices: {
      monthly: { perMonth: 'R$ 59,90', billing: 'Cobrado todo mês' },
      semestral: { perMonth: 'R$ 49,90', billing: 'R$ 299,40 por semestre, 17% a menos' },
      yearly: { perMonth: 'R$ 39,90', billing: 'R$ 478,80 por ano, 33% a menos' },
    },
    // Race features are not built yet -- drop this flag when they ship.
    isInDevelopment: true,
  },
]
