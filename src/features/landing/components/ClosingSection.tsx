'use client'

import { InstallPWAButton } from '@/components/InstallPWAButton'
import { LaunchCountdown, useLaunchCountdown } from '@/features/waitlist'

interface ClosingSectionProps {
  onOpenWaitlist: () => void
  isFull: boolean
}

export function ClosingSection({ onOpenWaitlist, isFull }: ClosingSectionProps) {
  const { timeLeft, hasLaunched } = useLaunchCountdown()
  const ctaLabel = isFull ? 'Entrar na lista de espera' : 'Inscreva-se'

  return (
    <>
      <section className="flex flex-col items-start gap-10 bg-navy px-5 py-16 text-white lg:flex-row lg:items-end lg:justify-between lg:px-[58px] lg:py-24">
        <h2 className="max-w-[760px] font-condensed text-[52px] font-bold leading-[0.95] lg:text-[92px]">
          {isFull ? 'O Primeiro Pelotão está completo' : 'São 100 vagas na primeira largada'}
        </h2>
        <div className="flex shrink-0 flex-col items-start gap-8">
          {!hasLaunched && <LaunchCountdown timeLeft={timeLeft} />}
          <button
            type="button"
            onClick={onOpenWaitlist}
            className="min-h-[60px] shrink-0 bg-[#00DB4D] px-8 text-xl font-semibold text-navy hover:bg-[#00C244]"
          >
            {ctaLabel}
          </button>
        </div>
      </section>

      <section className="flex flex-col items-start gap-7 bg-[#ECEEF1] px-5 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-[58px] lg:py-[72px]">
        <div>
          <h2 className="mb-2 font-condensed text-[42px] font-bold leading-none lg:text-[52px]">
            Leve a Runmind no celular
          </h2>
          <p className="max-w-[560px]">
            Instale direto do navegador, no Android ou no iPhone, e veja sua semana e sua evolução.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-4">
          <InstallPWAButton className="min-h-[60px] bg-navy px-8 text-xl text-white hover:bg-black" />
          <button
            type="button"
            onClick={onOpenWaitlist}
            className="min-h-[60px] shrink-0 bg-[#00DB4D] px-8 text-xl font-semibold text-navy hover:bg-[#00C244]"
          >
            {ctaLabel}
          </button>
        </div>
      </section>
    </>
  )
}
