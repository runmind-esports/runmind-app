import type { PlanPrices } from './content'

// Prices and the trial offer stay hidden until subscriptions open. Nothing
// imports this file until then, which keeps the values out of the public
// bundle: import it only where `sale` is passed to PlansSection, and leave it
// out of the barrel file.
export const SALE_CTA_LABEL = 'Testar 15 dias'

export const PLAN_PRICES: PlanPrices = {
  Iniciante: {
    monthly: { perMonth: 'R$ 19,90', billing: 'Cobrado todo mês' },
    semestral: { perMonth: 'R$ 16,65', billing: 'R$ 99,90 por semestre, 16% a menos' },
    yearly: { perMonth: 'R$ 14,90', billing: 'R$ 178,80 por ano, 25% a menos' },
  },
  Amador: {
    monthly: { perMonth: 'R$ 39,90', billing: 'Cobrado todo mês' },
    semestral: { perMonth: 'R$ 29,90', billing: 'R$ 179,40 por semestre, 25% a menos' },
    yearly: { perMonth: 'R$ 19,90', billing: 'R$ 238,80 por ano, 50% a menos' },
  },
  Elite: {
    monthly: { perMonth: 'R$ 59,90', billing: 'Cobrado todo mês' },
    semestral: { perMonth: 'R$ 49,90', billing: 'R$ 299,40 por semestre, 17% a menos' },
    yearly: { perMonth: 'R$ 39,90', billing: 'R$ 478,80 por ano, 33% a menos' },
  },
}
