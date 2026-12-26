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
  tagline: string
  monthly: string
  semestral: string
  yearly: string
  features: string[]
  isHighlighted?: boolean
  isComingSoon?: boolean
}

export const LANDING_PLANS: LandingPlan[] = [
  {
    name: 'Iniciante',
    tagline: 'Para começar e manter a constância.',
    monthly: 'R$ 19,90',
    semestral: 'R$ 99,90',
    yearly: 'R$ 178,80',
    features: [
      'Plano semanal do Método Runmind, de 5 a 42 km',
      'Treinador virtual no WhatsApp',
      '20 RunPoints por dia',
      'Só texto, sem anexos',
    ],
  },
  {
    name: 'Amador',
    tagline: 'Para evoluir a cada treino.',
    monthly: 'R$ 39,90',
    semestral: 'R$ 179,40',
    yearly: 'R$ 238,80',
    features: [
      'Tudo do Iniciante',
      'Plano ajustado a cada treino',
      '100 RunPoints por dia',
      '10 anexos por dia: foto, áudio ou print',
    ],
    isHighlighted: true,
  },
  {
    name: 'Elite',
    tagline: 'Para preparar provas com estratégia.',
    monthly: 'R$ 59,90',
    semestral: 'R$ 299,40',
    yearly: 'R$ 478,80',
    features: [
      'Tudo do Amador',
      '300 RunPoints e 30 anexos por dia',
      'Calendário com até 3 provas-alvo',
      'Estratégia de ritmo para cada prova',
      'Atendimento com prioridade',
    ],
    // Race features are not built yet -- drop this flag when they ship.
    isComingSoon: true,
  },
]
