import { z } from 'zod'

// Invite codes are typed by hand, so validation tolerates case and
// surrounding spaces -- normalization to uppercase happens in
// toWaitlistPayload, not here, to keep the form schema's input and
// output types identical for zodResolver.
const inviteCodePattern = /^[A-Z0-9-]{4,20}$/
const instagramPattern = /^[A-Za-z0-9._]{1,30}$/

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export const waitlistSchema = z.object({
  inviteCode: z
    .string()
    .min(1, 'Informe o código convite')
    .refine((value) => inviteCodePattern.test(value.trim().toUpperCase()), {
      message: 'Use de 4 a 20 caracteres: letras, números e hífen',
    }),
  fullName: z
    .string()
    .min(1, 'Informe seu nome completo')
    .max(120, 'Máximo de 120 caracteres')
    .refine((value) => value.trim().split(/\s+/).filter(Boolean).length >= 2, {
      message: 'Informe nome e sobrenome',
    }),
  // Brazilian mobile: 2-digit DDD + a leading 9 + 8 more digits = 11
  // digits total, mirroring the (XX) 9XXXX-XXXX mask shown in the field.
  whatsapp: z.string().superRefine((value, ctx) => {
    const digits = onlyDigits(value)
    if (digits.length !== 11) {
      ctx.addIssue({ code: 'custom', message: 'Informe um celular válido com DDD' })
      return
    }
    if (digits[2] !== '9') {
      ctx.addIssue({ code: 'custom', message: 'Informe um número de celular (com o 9)' })
    }
  }),
  email: z.string().min(1, 'Informe seu e-mail').email('E-mail inválido'),
  instagram: z
    .string()
    .min(1, 'Informe seu Instagram')
    .refine((value) => instagramPattern.test(value.trim().replace(/^@/, '')), {
      message: '1 a 30 caracteres: letras, números, ponto ou sublinhado',
    }),
  consent: z.boolean().refine((value) => value === true, {
    message: 'É preciso aceitar para continuar',
  }),
})

export type WaitlistInput = z.infer<typeof waitlistSchema>

// Once the first group is full: no coupon to check, and only the data needed
// to notify the person (LGPD data minimization), so no Instagram either.
export const standbySchema = waitlistSchema.pick({
  fullName: true,
  whatsapp: true,
  email: true,
  consent: true,
})

export type StandbyInput = z.infer<typeof standbySchema>

export const FIRST_GROUP_SOURCE = 'landing-primeiro-pelotao'
export const STANDBY_SOURCE = 'landing-lista-de-espera'

export interface WaitlistPayload {
  inviteCode: string
  fullName: string
  whatsapp: string
  email: string
  instagram: string
  consentAt: string
  source: typeof FIRST_GROUP_SOURCE
}

export interface StandbyPayload {
  fullName: string
  whatsapp: string
  email: string
  consentAt: string
  source: typeof STANDBY_SOURCE
}

export function toWaitlistPayload(input: WaitlistInput): WaitlistPayload {
  return {
    inviteCode: input.inviteCode.trim().toUpperCase(),
    fullName: input.fullName.trim(),
    whatsapp: onlyDigits(input.whatsapp),
    email: input.email.trim().toLowerCase(),
    instagram: `@${input.instagram.trim().replace(/^@/, '')}`,
    consentAt: new Date().toISOString(),
    source: FIRST_GROUP_SOURCE,
  }
}

export function toStandbyPayload(input: StandbyInput): StandbyPayload {
  return {
    fullName: input.fullName.trim(),
    whatsapp: onlyDigits(input.whatsapp),
    email: input.email.trim().toLowerCase(),
    consentAt: new Date().toISOString(),
    source: STANDBY_SOURCE,
  }
}
