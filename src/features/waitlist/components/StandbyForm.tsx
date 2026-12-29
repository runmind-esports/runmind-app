'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Loader2 } from 'lucide-react'
import { standbySchema, toStandbyPayload, type StandbyInput } from '../waitlist.schema'
import { waitlistApi } from '../waitlistApi'
import { fieldClassName, formatWhatsapp } from './formFields'

interface StandbyFormProps {
  // Carried over when the last spot goes while the visitor is filling in
  // the first-group form. Consent is never carried over: it covers a
  // different purpose here.
  initialValues: Omit<StandbyInput, 'consent'>
  filledWhileTyping: boolean
}

export function StandbyForm({ initialValues, filledWhileTyping }: StandbyFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StandbyInput>({
    resolver: zodResolver(standbySchema),
    mode: 'onTouched',
    defaultValues: { ...initialValues, consent: false },
  })

  const whatsappField = register('whatsapp')

  const onSubmit = async (data: StandbyInput) => {
    setSubmitError(null)
    try {
      await waitlistApi.submit(toStandbyPayload(data))
      setIsSubmitted(true)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível enviar seu contato. Tente novamente.')
    }
  }

  if (isSubmitted) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-[rgba(0,219,77,0.12)] border border-[rgba(0,219,77,0.3)] flex items-center justify-center mx-auto mb-5">
          <Check className="w-6 h-6 text-[#00B836]" />
        </div>
        <h2 className="font-display font-bold text-xl text-[#14162E] mb-2">Você está na lista de espera</h2>
        <p className="text-sm font-light leading-relaxed text-[#6B7088]">
          Avisaremos pelo WhatsApp ou e-mail quando abrirem novas vagas ou as assinaturas.
        </p>
      </div>
    )
  }

  return (
    <>
      <h2 className="font-display font-bold text-xl text-[#14162E] mb-2 pr-8">Entre na lista de espera</h2>
      <p role="status" className="text-sm font-light leading-relaxed text-[#6B7088] mb-6">
        {filledWhileTyping
          ? 'As 100 vagas do Primeiro Pelotão acabaram enquanto você se inscrevia. Confirme seus dados e avisamos quando abrirem novas vagas ou as assinaturas.'
          : 'As 100 vagas do Primeiro Pelotão foram preenchidas. Deixe seu contato e avisamos quando abrirem novas vagas ou as assinaturas.'}
      </p>

      {submitError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{submitError}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <div>
          <label htmlFor="standby-fullName" className="block text-xs font-bold text-[#14162E] mb-1.5">
            Nome completo
          </label>
          <input
            id="standby-fullName"
            type="text"
            autoComplete="name"
            placeholder="Seu nome e sobrenome"
            className={fieldClassName(!!errors.fullName)}
            {...register('fullName')}
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-red-500">{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="standby-whatsapp" className="block text-xs font-bold text-[#14162E] mb-1.5">
            WhatsApp
          </label>
          <input
            id="standby-whatsapp"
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
          <label htmlFor="standby-email" className="block text-xs font-bold text-[#14162E] mb-1.5">
            E-mail
          </label>
          <input
            id="standby-email"
            type="email"
            autoComplete="email"
            placeholder="voce@email.com"
            className={fieldClassName(!!errors.email)}
            {...register('email')}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 rounded border-[1.5px] border-[rgba(20,22,46,0.2)] text-[#00DB4D] focus:ring-[#00DB4D] flex-shrink-0"
              {...register('consent')}
            />
            <span className="text-xs leading-relaxed text-[#6B7088]">
              Aceito que a Runmind guarde estes dados para me avisar, por WhatsApp e e-mail, sobre novas vagas e a
              abertura das assinaturas, conforme a{' '}
              <Link href="/privacy" target="_blank" className="text-[#14162E] font-semibold underline">
                Política de Privacidade
              </Link>
              . Posso sair da lista quando quiser, escrevendo para atendimento@runmind.com.br.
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
            'Entrar na lista de espera'
          )}
        </button>
      </form>
    </>
  )
}
