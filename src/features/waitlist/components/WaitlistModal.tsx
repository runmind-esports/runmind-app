'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { CheckCircle2, Loader2, X } from 'lucide-react'
import { formatWhatsapp, waitlistSchema, WaitlistInput } from '../schemas/waitlist.schema'
import { waitlistApi } from '../services/waitlistApi'

interface WaitlistModalProps {
  isOpen: boolean
  onClose: () => void
}

const INPUT_CLASS =
  'w-full rounded-xl border-[1.5px] border-[rgba(20,22,46,0.12)] bg-white px-4 py-3 text-[16px] text-[#14162E] outline-none transition-colors placeholder:text-[#A8ADBE] focus:border-[#14162E] aria-[invalid=true]:border-red-500'
const LABEL_CLASS = 'text-[13px] font-semibold text-[#14162E]'
const ERROR_CLASS = 'text-[12px] text-red-600'

const DEFAULT_VALUES: WaitlistInput = {
  inviteCode: '',
  fullName: '',
  whatsapp: '',
  email: '',
  instagram: '',
  consent: false,
}

export function WaitlistModal({ isOpen, onClose }: WaitlistModalProps) {
  const [isSuccess, setIsSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistInput>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  })

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    dialogRef.current?.querySelector<HTMLInputElement>('input')?.focus()
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) return
    setIsSuccess(false)
    setSubmitError(null)
    reset(DEFAULT_VALUES)
  }, [isOpen, reset])

  if (!isOpen) return null

  const handleJoin = async (data: WaitlistInput) => {
    setSubmitError(null)
    try {
      await waitlistApi.join(data)
      setIsSuccess(true)
    } catch (error) {
      console.error('Error joining waitlist:', error)
      const message = isAxiosError(error) ? error.response?.data?.error : null
      setSubmitError(typeof message === 'string' ? message : 'Não foi possível enviar agora. Tente novamente.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="waitlist-title"
        className="relative my-6 w-full max-w-[480px] rounded-[20px] bg-white p-6 sm:p-8 text-[#14162E] shadow-[0_24px_64px_rgba(20,22,46,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-[#6B7088] transition-colors hover:bg-[#F5F6F7] hover:text-[#14162E]"
        >
          <X className="h-5 w-5" />
        </button>

        {isSuccess ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-[#00DB4D]" />
            <h2 id="waitlist-title" className="font-display text-[24px] font-extrabold tracking-tight">
              Você está no primeiro pelotão!
            </h2>
            <p className="text-[15px] leading-relaxed text-[#6B7088]">
              Recebemos sua inscrição. Em breve entraremos em contato pelo WhatsApp ou e-mail.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 min-h-[48px] rounded-full bg-[#14162E] px-8 text-[15px] font-bold text-white transition-all hover:bg-[#1C2040]"
            >
              Fechar
            </button>
          </div>
        ) : (
          <>
            <h2 id="waitlist-title" className="pr-10 font-display text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-tight">
              Faça parte do primeiro pelotão!
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#6B7088]">
              Preencha seus dados para garantir seu lugar entre os primeiros corredores da Runmind.
            </p>

            <form onSubmit={handleSubmit(handleJoin)} noValidate className="mt-6 flex flex-col gap-4">
              {submitError && (
                <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[13px] text-red-600">
                  {submitError}
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="waitlist-invite" className={LABEL_CLASS}>
                  Código convite (cupom)
                </label>
                <input id="waitlist-invite" aria-invalid={errors.inviteCode ? true : undefined} autoComplete="off" placeholder="Digite o cupom" maxLength={20} spellCheck={false} className={`${INPUT_CLASS} uppercase placeholder:normal-case`} {...register('inviteCode')} />
                {errors.inviteCode && <span className={ERROR_CLASS}>{errors.inviteCode.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="waitlist-name" className={LABEL_CLASS}>Seu nome completo</label>
                <input id="waitlist-name" aria-invalid={errors.fullName ? true : undefined} autoComplete="name" placeholder="Nome e sobrenome" className={INPUT_CLASS} {...register('fullName')} />
                {errors.fullName && <span className={ERROR_CLASS}>{errors.fullName.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="waitlist-whatsapp" className={LABEL_CLASS}>Seu WhatsApp</label>
                <input
                  id="waitlist-whatsapp" aria-invalid={errors.whatsapp ? true : undefined}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(11) 99999-9999"
                  maxLength={15}
                  className={INPUT_CLASS}
                  {...register('whatsapp', {
                    onChange: (e) => {
                      e.target.value = formatWhatsapp(e.target.value)
                    },
                  })}
                />
                {errors.whatsapp && <span className={ERROR_CLASS}>{errors.whatsapp.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="waitlist-email" className={LABEL_CLASS}>Seu melhor e-mail</label>
                <input id="waitlist-email" aria-invalid={errors.email ? true : undefined} type="email" inputMode="email" autoComplete="email" placeholder="nome@email.com" className={INPUT_CLASS} {...register('email')} />
                {errors.email && <span className={ERROR_CLASS}>{errors.email.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="waitlist-instagram" className={LABEL_CLASS}>
                  Perfil no Instagram
                </label>
                <input id="waitlist-instagram" aria-invalid={errors.instagram ? true : undefined} autoComplete="off" placeholder="@seuperfil" className={INPUT_CLASS} {...register('instagram')} />
                {errors.instagram && <span className={ERROR_CLASS}>{errors.instagram.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="waitlist-consent" className="flex items-start gap-3 text-[13px] leading-relaxed text-[#6B7088]">
                  <input id="waitlist-consent" type="checkbox" className="mt-1 h-4 w-4 flex-none accent-[#14162E]" {...register('consent')} />
                  <span>
                    Autorizo a Runmind a usar esses dados para entrar em contato comigo sobre o lançamento, conforme a{' '}
                    <Link href="/privacy" target="_blank" className="font-semibold text-[#14162E] underline">
                      Política de Privacidade
                    </Link>
                    .
                  </span>
                </label>
                {errors.consent && <span className={ERROR_CLASS}>{errors.consent.message}</span>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#00DB4D] text-[15px] font-bold text-[#14162E] shadow-[0_4px_20px_rgba(0,219,77,0.35)] transition-all hover:-translate-y-0.5 disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Quero fazer parte
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
