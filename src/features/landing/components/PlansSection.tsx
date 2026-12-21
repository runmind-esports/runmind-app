'use client'

import { PLANS } from '../content'

interface PlansSectionProps {
  onOpenWaitlist: () => void
}

export function PlansSection({ onOpenWaitlist }: PlansSectionProps) {
  return (
    <section id="plans" className="scroll-mt-[74px] bg-track">
      <h2 className="px-5 pb-8 pt-16 font-condensed text-[42px] font-bold leading-none lg:px-[58px] lg:text-[68px]">
        Escolha sua raia
      </h2>
      <ul className="border-b-[5px] border-track-line">
        {PLANS.map((plan) => (
          <li
            key={plan.name}
            className="grid items-center gap-x-6 gap-y-3 border-t-[5px] border-track-line px-5 py-6 lg:grid-cols-[1.2fr_1fr_1.6fr_220px] lg:px-[58px]"
          >
            <h3 className="text-[28px] font-semibold leading-tight">{plan.name}</h3>
            <p className="whitespace-nowrap font-condensed text-5xl font-bold leading-none">
              {plan.price}
              {plan.suffix && <span className="text-2xl"> {plan.suffix}</span>}
            </p>
            <p className="font-medium">{plan.details}</p>
            {plan.isAvailable ? (
              <button
                type="button"
                onClick={onOpenWaitlist}
                className="min-h-[52px] bg-navy font-semibold text-white hover:bg-black"
              >
                Garantir vaga
              </button>
            ) : (
              <p className="font-semibold">Em breve</p>
            )}
          </li>
        ))}
      </ul>
      <p className="px-5 pb-16 pt-6 font-medium lg:px-[58px]">
        RunPoints são seu crédito diário de conversa no WhatsApp. Eles voltam todo dia.
      </p>
    </section>
  )
}
