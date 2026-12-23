'use client'

interface PlansSectionProps {
  onOpenWaitlist: () => void
}

export function PlansSection({ onOpenWaitlist }: PlansSectionProps) {
  return (
    <section id="plans" className="scroll-mt-[74px] bg-track">
      <div className="flex flex-col items-start gap-6 border-b-[5px] border-t-[5px] border-track-line px-5 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-[58px]">
        <div>
          <h2 className="mb-3 font-condensed text-[42px] font-bold leading-none lg:text-[68px]">
            Comece de graça
          </h2>
          <p className="max-w-[560px] font-medium">
            20 RunPoints e 2 anexos por dia, sem custo. RunPoints são seu crédito diário de conversa no WhatsApp — eles voltam todo dia.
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
    </section>
  )
}
