export const HOW_IT_WORKS_STEPS = [
  {
    title: 'Conecte seus dados',
    description: 'Strava, Garmin ou Google Health. O histórico vem junto, sem digitar nada.',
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

export interface LandingPlan {
  name: string
  description: string
  limits: string
  monthlyPrice: string
  // Yearly plan, charged once a year.
  yearlyPrice: string
  yearlyMonthlyEquivalent: string
  yearlySavings: string
  isInDevelopment?: boolean
}

export const LANDING_PLANS: LandingPlan[] = [
  {
    name: 'Iniciante',
    description:
      'Para começar e manter a constância. Plano semanal do Método Runmind, de 5 a 42 km, e treinador virtual no WhatsApp.',
    limits: '20 RunPoints por dia, conversa por texto',
    monthlyPrice: 'R$ 19,90',
    yearlyPrice: 'R$ 178,80',
    yearlyMonthlyEquivalent: 'R$ 14,90',
    yearlySavings: '25%',
  },
  {
    name: 'Amador',
    description: 'Para evoluir a cada treino. Tudo do Iniciante, e cada corrida concluída ajusta a sua semana seguinte.',
    limits: '100 RunPoints por dia e suporte por áudio',
    monthlyPrice: 'R$ 39,90',
    yearlyPrice: 'R$ 238,80',
    yearlyMonthlyEquivalent: 'R$ 19,90',
    yearlySavings: '50%',
  },
  {
    name: 'Elite',
    description:
      'Para preparar provas com estratégia. Tudo do Amador, calendário com até 3 provas-alvo, ritmo planejado para cada uma e atendimento com prioridade.',
    limits: '300 RunPoints por dia e suporte por áudio',
    monthlyPrice: 'R$ 59,90',
    yearlyPrice: 'R$ 478,80',
    yearlyMonthlyEquivalent: 'R$ 39,90',
    yearlySavings: '33%',
    // Race features are not built yet -- drop this flag when they ship.
    isInDevelopment: true,
  },
]
