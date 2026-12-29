'use client'

import { useState } from 'react'
import { BILLING_PERIODS, LANDING_PLANS, type BillingPeriod, type PlanName, type PlanPrices } from '../content'

interface PlansSectionProps {
  onOpenWaitlist: () => void
  isFull: boolean
  // Absent until subscriptions open -- lanes then hide the prices and show a
  // status instead of a button that leads nowhere. Passing it opens all three
  // plans, so audio support and Elite's race features must ship first. Never
  // open it by date.
  sale?: {
    prices: PlanPrices
    ctaLabel: string
    onSubscribe: (planName: PlanName, period: BillingPeriod) => void
  }
}

const LANE =
  'grid gap-x-10 gap-y-4 border-t-[5px] border-track-line px-5 py-7 lg:grid-cols-[250px_1fr_250px_210px] lg:items-center lg:px-[58px]'
const LANE_TITLE = 'font-condensed text-[52px] font-bold leading-none lg:text-[64px]'
const LANE_BUTTON =
  'min-h-[54px] justify-self-start bg-navy px-6 text-[19px] font-semibold text-white hover:bg-black lg:w-full'

export function PlansSection({ onOpenWaitlist, isFull, sale }: PlansSectionProps) {
  const [period, setPeriod] = useState<BillingPeriod>('monthly')
  const hiddenPriceBilling = BILLING_PERIODS.find(({ value }) => value === period)?.billing

  return (
    <section id="plans" className="scroll-mt-[74px] border-b-[5px] border-track-line bg-track">
      <div className="flex flex-col gap-8 border-t-[5px] border-track-line px-5 py-12 lg:flex-row lg:items-end lg:justify-between lg:px-[58px]">
        <div>
          <h2 className="mb-3 font-condensed text-[42px] font-bold leading-none lg:text-[68px]">Escolha sua raia</h2>
          <p className="max-w-[640px] font-medium">
            As assinaturas abrem em breve, já com suporte por áudio no Amador e no Elite.
          </p>
        </div>

        <fieldset className="shrink-0">
          <legend className="sr-only">Período de cobrança</legend>
          <div className="grid grid-cols-3 bg-navy p-1.5 text-[17px] font-semibold text-white sm:inline-grid sm:text-[19px]">
            {BILLING_PERIODS.map(({ value, label }) => (
              <label key={value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="billing-period"
                  value={value}
                  checked={period === value}
                  onChange={() => setPeriod(value)}
                  className="peer sr-only"
                />
                <span className="flex min-h-[44px] items-center justify-center px-4 transition-colors peer-checked:bg-[#00DB4D] peer-checked:text-navy peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-white motion-reduce:transition-none sm:px-5">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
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
              {sale ? (
                sale.prices[plan.name][period].perMonth
              ) : (
                <>
                  <span className="sr-only">Preço em breve</span>
                  <span aria-hidden="true" className="line-through decoration-track-line decoration-dashed decoration-[4px]">
                    R$ XX,XX
                  </span>
                </>
              )}
              <span className="font-landing text-lg font-medium"> /mês</span>
            </p>
            <p className="mt-1.5 text-balance text-base font-medium">
              {sale ? sale.prices[plan.name][period].billing : hiddenPriceBilling}
            </p>
          </div>
          {sale ? (
            <button type="button" onClick={() => sale.onSubscribe(plan.name, period)} className={LANE_BUTTON}>
              {sale.ctaLabel}
            </button>
          ) : (
            <p className="font-semibold">Abre em breve</p>
          )}
        </article>
      ))}

      <article className={`${LANE} border-navy bg-navy text-white`}>
        <h3 className="font-condensed text-[42px] font-bold leading-none lg:text-[48px]">Primeiro Pelotão</h3>
        <p className="max-w-[520px]">
          {isFull
            ? 'As 100 vagas foram preenchidas. Deixe seu contato e avisamos quando abrirem novas vagas ou as assinaturas.'
            : 'Comece de graça com o cupom, sem cartão e sem assinar nada.'}
        </p>
        <p className="font-condensed text-[46px] font-bold leading-none">{isFull ? 'Vagas esgotadas' : '30 dias grátis'}</p>
        <button
          type="button"
          onClick={onOpenWaitlist}
          className="min-h-[54px] justify-self-start bg-[#00DB4D] px-6 text-[19px] font-semibold text-navy hover:bg-[#00C244] lg:w-full"
        >
          {isFull ? 'Lista de espera' : 'Inscreva-se'}
        </button>
      </article>
    </section>
  )
}
