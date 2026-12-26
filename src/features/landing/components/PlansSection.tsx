'use client'

import { useState } from 'react'
import { LANDING_PLANS } from '../content'

interface PlansSectionProps {
  onOpenWaitlist: () => void
  // Absent until subscriptions open -- lanes then show a status instead of
  // a button that leads nowhere.
  onSubscribe?: (planName: string, isYearly: boolean) => void
}

const LANE =
  'grid gap-x-10 gap-y-4 border-t-[5px] border-track-line px-5 py-7 lg:grid-cols-[250px_1fr_250px_210px] lg:items-center lg:px-[58px]'
const LANE_TITLE = 'font-condensed text-[52px] font-bold leading-none lg:text-[64px]'
const LANE_BUTTON =
  'min-h-[54px] justify-self-start bg-navy px-6 text-[19px] font-semibold text-white hover:bg-black lg:w-full'

export function PlansSection({ onOpenWaitlist, onSubscribe }: PlansSectionProps) {
  const [isYearly, setIsYearly] = useState(false)

  return (
    <section id="plans" className="scroll-mt-[74px] border-b-[5px] border-track-line bg-track">
      <div className="flex flex-col gap-8 border-t-[5px] border-track-line px-5 py-12 lg:flex-row lg:items-end lg:justify-between lg:px-[58px]">
        <div>
          <h2 className="mb-3 font-condensed text-[42px] font-bold leading-none lg:text-[68px]">Escolha sua raia</h2>
          <p className="max-w-[640px] font-medium">
            Todo plano começa com 15 dias grátis. Cancele nesse período e não pague nada. Depois, a assinatura renova
            sozinha, e avisamos antes da primeira cobrança.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-[19px] font-semibold">
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setIsYearly(false)}>
            Mensal
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={isYearly}
            aria-label="Ver preços do plano anual"
            onClick={() => setIsYearly((prev) => !prev)}
            className="h-11 w-[76px] bg-navy p-1.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <span
              className={`block h-8 w-8 bg-[#00DB4D] transition-transform motion-reduce:transition-none ${
                isYearly ? 'translate-x-8' : ''
              }`}
            />
          </button>
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setIsYearly(true)}>
            Anual
          </button>
        </div>
      </div>

      {LANDING_PLANS.map((plan) => (
        <article key={plan.name} className={LANE}>
          <h3 className={LANE_TITLE}>{plan.name}</h3>
          <div className="max-w-[520px]">
            <p>{plan.description}</p>
            <p className="mt-1.5 font-semibold">{plan.limits}</p>
          </div>
          <div aria-live="polite">
            <p className="whitespace-nowrap font-condensed text-[46px] font-bold leading-none">
              {isYearly ? plan.yearlyMonthlyEquivalent : plan.monthlyPrice}
              <span className="font-landing text-lg font-medium"> /mês</span>
            </p>
            <p className="mt-1.5 text-base font-medium">
              {isYearly ? `${plan.yearlyPrice} por ano, ${plan.yearlySavings} a menos` : 'Cobrado todo mês'}
            </p>
          </div>
          {onSubscribe && !plan.isInDevelopment ? (
            <button type="button" onClick={() => onSubscribe(plan.name, isYearly)} className={LANE_BUTTON}>
              Testar 15 dias
            </button>
          ) : (
            <p className="font-semibold">{plan.isInDevelopment ? 'Em desenvolvimento' : 'Abre em breve'}</p>
          )}
        </article>
      ))}

      <article className={`${LANE} border-navy bg-navy text-white`}>
        <h3 className="font-condensed text-[42px] font-bold leading-none lg:text-[48px]">Primeiro Pelotão</h3>
        <p className="max-w-[520px]">
          Tem o cupom? Treine com os recursos do Amador, sem cartão e sem assinar nada.
        </p>
        <p className="font-condensed text-[46px] font-bold leading-none">30 dias grátis</p>
        <button
          type="button"
          onClick={onOpenWaitlist}
          className="min-h-[54px] justify-self-start bg-[#00DB4D] px-6 text-[19px] font-semibold text-navy hover:bg-[#00C244] lg:w-full"
        >
          Inscreva-se
        </button>
      </article>
    </section>
  )
}
