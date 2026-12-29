'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, Loader2, Check } from 'lucide-react'
import { waitlistSchema, toWaitlistPayload, type WaitlistInput } from '../waitlist.schema'
import { FirstGroupFullError, waitlistApi } from '../waitlistApi'
import { useModalDismiss } from '../hooks/useModalDismiss'
import { fieldClassName, formatWhatsapp } from './formFields'
import { StandbyForm } from './StandbyForm'

interface WaitlistModalProps {
  isOpen: boolean
  onClose: () => void
  isFull: boolean
  // The server refused a sign-up because the last spot was taken.
  onFull: () => void
}

export function WaitlistModal({ isOpen, onClose, isFull, onFull }: WaitlistModalProps) {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [filledWhileTyping, setFilledWhileTyping] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistInput>({
    resolver: zodResolver(waitlistSchema),
    mode: 'onTouched',
    defaultValues: {
      inviteCode: '',
      fullName: '',
      whatsapp: '',
      email: '',
      instagram: '',
      consent: false,
    },
  })

  useModalDismiss(isOpen, onClose)

  const whatsappField = register('whatsapp')

  if (!isOpen) return null

  const handleClose = () => {
    onClose()
    // Delayed so the form doesn't visibly flash blank while the modal is
    // still closing.
    setTimeout(() => {
      reset()
      setIsSubmitted(false)
      setSubmitError(null)
      setFilledWhileTyping(false)
    }, 200)
  }

  const onSubmit = async (data: WaitlistInput) => {
    setSubmitError(null)
    try {
      await waitlistApi.submit(toWaitlistPayload(data))
      setIsSubmitted(true)
    } catch (error) {
      if (error instanceof FirstGroupFullError) {
        setFilledWhileTyping(true)
        onFull()
        return
      }
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível enviar sua inscrição. Tente novamente.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-8 overflow-y-auto"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-[20px] p-7 sm:p-8 my-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#A8ADBE] hover:text-[#14162E] hover:bg-[#F5F6F7] transition-colors"
        >
          <X className="w-[18px] h-[18px]" />
        </button>

        {isSubmitted ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-[rgba(0,219,77,0.12)] border border-[rgba(0,219,77,0.3)] flex items-center justify-center mx-auto mb-5">
              <Check className="w-6 h-6 text-[#00B836]" />
            </div>
            <h2 className="font-display font-bold text-xl text-[#14162E] mb-2">Você está no primeiro pelotão!</h2>
            <p className="text-sm font-light leading-relaxed text-[#6B7088]">
              Recebemos sua inscrição. Em breve entraremos em contato pelo WhatsApp ou e-mail.
            </p>
          </div>
        ) : isFull ? (
          <StandbyForm
            initialValues={{
              fullName: getValues('fullName'),
              whatsapp: getValues('whatsapp'),
              email: getValues('email'),
            }}
            filledWhileTyping={filledWhileTyping}
          />
        ) : (
          <>
            <h2 className="font-display font-bold text-xl text-[#14162E] mb-2">Faça parte do primeiro pelotão!</h2>
            <p className="text-sm font-light leading-relaxed text-[#6B7088] mb-6">
              Preencha seus dados para garantir seu lugar entre os primeiros corredores da Runmind.
            </p>

            {submitError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
              <div>
                <label htmlFor="inviteCode" className="block text-xs font-bold text-[#14162E] mb-1.5">
                  Código convite
                </label>
                <input
                  id="inviteCode"
                  type="text"
                  autoCapitalize="characters"
                  placeholder="EX: PELOTAO01"
                  className={fieldClassName(!!errors.inviteCode)}
                  {...register('inviteCode')}
                />
                {errors.inviteCode && <p className="mt-1.5 text-xs text-red-500">{errors.inviteCode.message}</p>}
              </div>

              <div>
                <label htmlFor="fullName" className="block text-xs font-bold text-[#14162E] mb-1.5">
                  Nome completo
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Seu nome e sobrenome"
                  className={fieldClassName(!!errors.fullName)}
                  {...register('fullName')}
                />
                {errors.fullName && <p className="mt-1.5 text-xs text-red-500">{errors.fullName.message}</p>}
              </div>

              <div>
                <label htmlFor="whatsapp" className="block text-xs font-bold text-[#14162E] mb-1.5">
                  WhatsApp
                </label>
                <input
                  id="whatsapp"
                  type="tel"
                  inputMode="numeric"
                  placeholder="(11) 9XXXX-XXXX"
                  className={fieldClassName(!!errors.whatsapp)}
                  {...whatsappField}
                  onChange={(event) => {
                    event.target.value = formatWhatsapp(event.target.value)
                    whatsappField.onChange(event)
                  }}
                />
                {errors.whatsapp && <p className="mt-1.5 text-xs text-red-500">{errors.whatsapp.message}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-bold text-[#14162E] mb-1.5">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="voce@email.com"
                  className={fieldClassName(!!errors.email)}
                  {...register('email')}
                />
                {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="instagram" className="block text-xs font-bold text-[#14162E] mb-1.5">
                  Instagram
                </label>
                <div
                  className={`flex items-center rounded-xl border-[1.5px] transition-colors focus-within:border-[#14162E] ${
                    errors.instagram ? 'border-red-400 focus-within:border-red-400' : 'border-[rgba(20,22,46,0.09)]'
                  }`}
                >
                  <span className="pl-4 text-sm text-[#A8ADBE]">@</span>
                  <input
                    id="instagram"
                    type="text"
                    placeholder="seu.usuario"
                    className="flex-1 min-w-0 px-2 py-3 pr-4 bg-transparent text-sm text-[#14162E] placeholder:text-[#A8ADBE] outline-none"
                    {...register('instagram')}
                  />
                </div>
                {errors.instagram && <p className="mt-1.5 text-xs text-red-500">{errors.instagram.message}</p>}
              </div>

              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 w-4 h-4 rounded border-[1.5px] border-[rgba(20,22,46,0.2)] text-[#00DB4D] focus:ring-[#00DB4D] flex-shrink-0"
                    {...register('consent')}
                  />
                  <span className="text-xs leading-relaxed text-[#6B7088]">
                    Li e concordo com a coleta dos meus dados conforme a{' '}
                    <Link href="/privacy" target="_blank" className="text-[#14162E] font-semibold underline">
                      Política de Privacidade
                    </Link>
                    .
                  </span>
                </label>
                {errors.consent && <p className="mt-1.5 text-xs text-red-500">{errors.consent.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#00DB4D] py-3.5 text-[15px] font-bold text-[#14162E] transition-all shadow-[0_4px_20px_rgba(0,219,77,0.3)] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(0,219,77,0.4)] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  'Garantir minha vaga'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
