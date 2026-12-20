'use client'

import { useRouter } from 'next/navigation'
import { ArrowRight, Loader2 } from 'lucide-react'
import { getTranslations } from '../i18n/translations'
import { WhatsAppCTA } from '@/features/whatsapp-cta'
import { useMyGroup, WeekPreview } from '@/features/my-group'

const NIVEL_LABELS: Record<string, string> = {
  inicio: 'Início',
  base: 'Base',
  estruturado: 'Estruturado',
}

function PlanPreview() {
  const t = getTranslations()
  const router = useRouter()
  const { myGroup, isLoading } = useMyGroup()

  if (isLoading) {
    return (
      <div className="w-full mt-8 flex items-center justify-center gap-2 text-sm text-[#6B7088]">
        <Loader2 className="w-4 h-4 animate-spin" />
        {t.success.planLoading}
      </div>
    )
  }

  if (!myGroup || myGroup.grupo.status !== 'aprovado') {
    return (
      <div className="w-full mt-8 rounded-2xl bg-[#F5F6F7] border-[1.5px] border-[rgba(20,22,46,0.09)] p-5 text-center">
        <p className="text-sm text-[#6B7088]">{t.success.planPending}</p>
      </div>
    )
  }

  const primeiraSemana = myGroup.grupo.planoDias?.find((s) => s.numero === 1) ?? myGroup.grupo.planoDias?.[0]

  return (
    <div className="w-full mt-8 rounded-2xl bg-[#F5F6F7] border-[1.5px] border-[rgba(20,22,46,0.09)] p-5 text-left">
      <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B7088] mb-1">
        {t.success.planLabel}
      </p>
      <p className="text-lg font-display font-bold text-[#14162E] mb-3">
        {NIVEL_LABELS[myGroup.grupo.nivel] ?? myGroup.grupo.nivel} · {myGroup.grupo.distancia}
      </p>
      {primeiraSemana ? (
        <>
          <p className="text-[13px] font-bold text-[#14162E] mb-2.5">
            Semana 1 de {myGroup.grupo.planoDias?.length} começa hoje
          </p>
          <WeekPreview dias={primeiraSemana.dias} />
        </>
      ) : (
        <p className="text-sm text-[#14162E] whitespace-pre-line line-clamp-5">
          {myGroup.grupo.planoBase}
        </p>
      )}
      <button
        onClick={() => router.push('/group')}
        className="mt-3 text-[#00DB4D] text-sm font-bold hover:opacity-80 transition-opacity"
      >
        {t.success.planCta}
      </button>
    </div>
  )
}

export function SuccessScreen() {
  const t = getTranslations()
  const router = useRouter()

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-lg mx-auto px-6 py-8 lg:px-8 lg:py-12 flex flex-col items-center justify-center min-h-screen text-center">
        {/* Animated check circle */}
        <div className="relative w-20 h-20 mb-6">
          <div className="absolute inset-0 rounded-full bg-[#00DB4D]/10 motion-safe:animate-fade-in-up" />
          <svg
            viewBox="0 0 96 96"
            className="w-20 h-20"
            aria-hidden="true"
          >
            <circle
              cx="48" cy="48" r="44"
              fill="none"
              stroke="#00DB4D"
              strokeWidth="3"
              className="motion-safe:animate-fade-in-up"
            />
            <path
              d="M28 50 L42 64 L68 34"
              fill="none"
              stroke="#00DB4D"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="motion-safe:animate-success-check"
            />
          </svg>
        </div>

        <h1 className="font-display font-bold text-2xl text-[#14162E] motion-safe:animate-fade-in-up">
          {t.success.title}
        </h1>
        <p className="mt-2 text-base text-[#6B7088] motion-safe:animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          {t.success.subtitle}
        </p>

        <PlanPreview />

        {/* Channel choice — WhatsApp (primary) or continue on web (secondary) */}
        <div className="w-full mt-10 pt-8 border-t border-[#E5E7EB] flex flex-col items-center">
          <p className="text-sm text-[#6B7088] mb-4 text-center">
            {t.success.whatsappHint}
          </p>
          <WhatsAppCTA variant="primary" showQR={true} />
        </div>

        <button
          onClick={() => router.push('/chat')}
          className="mt-8 text-[#6B7088] text-sm flex items-center gap-1 hover:text-[#14162E] transition-colors"
        >
          {t.success.webCta}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
