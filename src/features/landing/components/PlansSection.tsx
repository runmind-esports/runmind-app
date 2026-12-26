'use client'

import { LANDING_PLANS } from '../content'

interface PlansSectionProps {
  onOpenWaitlist: () => void
}

export function PlansSection({ onOpenWaitlist }: PlansSectionProps) {
  return (
    <section id="plans" className="scroll-mt-[74px] bg-track">
      <div className="border-b-[5px] border-t-[5px] border-track-line px-5 py-16 lg:px-[58px]">
        <h2 className="mb-3 font-condensed text-[42px] font-bold leading-none lg:text-[68px]">
          15 dias grátis em qualquer plano
        </h2>
        <p className="mb-10 max-w-[720px] font-medium">
          Assine, experimente e cancele dentro dos 15 dias sem pagar nada. Depois, a assinatura renova sozinha, e
          avisamos antes da primeira cobrança. As assinaturas abrem em breve.
        </p>

        <div className="grid gap-5 lg:grid-cols-3">
          {LANDING_PLANS.map((plan) => {
            const badge = plan.isComingSoon ? 'Em breve' : plan.isHighlighted ? 'Mais indicado' : null

            return (
              <article
                key={plan.name}
                className={`flex flex-col p-7 ${plan.isHighlighted ? 'bg-navy text-white' : 'bg-white'}`}
              >
                <div className="mb-1 flex min-h-[34px] items-center justify-between gap-3">
                  <h3 className="font-condensed text-[34px] font-bold leading-none">{plan.name}</h3>
                  {badge && (
                    <span
                      className={`px-2.5 py-1 text-sm font-semibold text-navy ${
                        plan.isHighlighted ? 'bg-[#00DB4D]' : 'bg-[#ECEEF1]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </div>
                <p className="mb-5">{plan.tagline}</p>
                <p className="font-condensed text-[46px] font-bold leading-none">
                  {plan.monthly} <span className="font-landing text-lg font-medium">/mês</span>
                </p>
                <p className="mb-6 mt-2 text-base">
                  Ou {plan.semestral} por semestre, ou {plan.yearly} por ano
                </p>
                <ul className="space-y-2.5 border-t-2 border-current pt-5">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>

        <p className="mt-6 max-w-[860px] font-medium">
          Qualquer nível de corrida cabe em qualquer plano: ele define quanto acompanhamento você tem, não a intensidade
          do treino.
        </p>

        <div className="mt-10 flex flex-col items-start gap-6 border-t-[5px] border-track-line pt-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="mb-2 font-condensed text-[34px] font-bold leading-none lg:text-[44px]">
              Primeiro Pelotão: 30 dias grátis
            </h3>
            <p className="max-w-[620px] font-medium">
              Quem entra com o cupom treina 30 dias com os recursos do Amador, sem cartão e sem assinar nada.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWaitlist}
            className="min-h-[60px] shrink-0 bg-navy px-8 text-xl font-semibold text-white hover:bg-black"
          >
            Inscreva-se
          </button>
        </div>
      </div>
    </section>
  )
}
