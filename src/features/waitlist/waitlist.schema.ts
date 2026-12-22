import { z } from 'zod'

// Invite codes are typed by hand, so validation tolerates case and
// surrounding spaces -- normalization to uppercase happens in
// toWaitlistPayload, not here, to keep the form schema's input and
// output types identical for zodResolver.
const inviteCodePattern = /^[A-Z0-9-]{4,20}$/

// Coupon announced for the first cohort (launch 04/01/2027)
export const VALID_INVITE_CODES = ['PRIMEIROPELOTAO']
const instagramPattern = /^[A-Za-z0-9._]{1,30}$/

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export const waitlistSchema = z.object({
  inviteCode: z
    .string()
    .min(1, 'Informe o cupom do primeiro pelotão')
    .refine((value) => inviteCodePattern.test(value.trim().toUpperCase()), {
      message: 'Use de 4 a 20 caracteres: letras, números e hífen',
    })
    .refine(
      (value) =>
        !inviteCodePattern.test(value.trim().toUpperCase()) ||
        VALID_INVITE_CODES.includes(value.trim().toUpperCase()),
      { message: 'Cupom não encontrado. Confira o código divulgado no Instagram da Runmind' },
    ),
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

export interface WaitlistPayload {
  inviteCode: string
  fullName: string
  whatsapp: string
  email: string
  instagram: string
  consentAt: string
  source: 'landing-primeiro-pelotao'
}

export function toWaitlistPayload(input: WaitlistInput): WaitlistPayload {
  return {
    inviteCode: input.inviteCode.trim().toUpperCase(),
    fullName: input.fullName.trim(),
    whatsapp: onlyDigits(input.whatsapp),
    email: input.email.trim().toLowerCase(),
    instagram: `@${input.instagram.trim().replace(/^@/, '')}`,
    consentAt: new Date().toISOString(),
    source: 'landing-primeiro-pelotao',
  }
}
