'use client'

import { LaunchCountdown, useLaunchCountdown } from '@/features/waitlist'

interface HeroSectionProps {
  onOpenWaitlist: () => void
}

const TITLE_LINES = ['Seu treinador', 'de corrida', 'no WhatsApp']
const LANE = 'border-t-[5px] border-track-line px-5 lg:pl-[19%] lg:pr-10'

export function HeroSection({ onOpenWaitlist }: HeroSectionProps) {
  const { timeLeft, hasLaunched } = useLaunchCountdown()

  return (
    <section className="relative flex flex-col overflow-hidden bg-track lg:min-h-[800px] lg:flex-row lg:justify-end">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/landing/street-race.webp"
        alt="Corrida de rua numa avenida, com corredores vindo de frente e público nas laterais"
        width={1340}
        height={887}
        className="h-[380px] w-full object-cover object-[0%_60%] lg:absolute lg:left-0 lg:top-0 lg:h-full lg:w-[66%]"
      />

      <div className="relative flex flex-col justify-center bg-track lg:w-[48%] lg:[clip-path:polygon(15%_0,100%_0,100%_100%,0_100%)]">
        <h1 className="font-condensed text-[clamp(56px,16vw,96px)] font-bold leading-none tracking-[-0.01em] lg:text-[clamp(70px,7.3vw,108px)]">
          {TITLE_LINES.map((line) => (
            <span key={line} className={`block whitespace-nowrap pb-2.5 pt-1.5 lg:pr-0 ${LANE}`}>
              {line}{' '}
            </span>
          ))}
        </h1>
        <p className={`py-[22px] text-xl font-medium leading-snug ${LANE}`}>
          Plano criado e acompanhado por treinador profissional, ajustado aos dados do seu relógio.
        </p>
        <div className={`flex flex-col items-start gap-3.5 py-[22px] ${LANE} ${hasLaunched ? 'border-b-[5px]' : ''}`}>
          <button
            type="button"
            onClick={onOpenWaitlist}
            className="min-h-[54px] bg-navy px-7 text-[19px] font-semibold text-white hover:bg-black"
          >
            Entrar no primeiro pelotão
          </button>
          <p className="font-semibold">
            {hasLaunched ? 'Grátis, sem cartão' : '100 vagas grátis, largada em 4 de janeiro de 2027'}
          </p>
        </div>
        {!hasLaunched && (
          <div className={`border-b-[5px] py-4 ${LANE}`}>
            <LaunchCountdown timeLeft={timeLeft} />
          </div>
        )}
      </div>
    </section>
  )
}
