import { z } from 'zod'

export const INVITE_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/

// Coupon announced for the first cohort (launch 04/01/2027)
export const VALID_INVITE_CODES = ['PRIMEIROPELOTAO']

export function formatWhatsapp(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits.length ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export const waitlistSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(1, 'Informe o cupom do primeiro pelotão')
    .transform((value) => value.toUpperCase())
    .refine((value) => INVITE_CODE_PATTERN.test(value), 'Código inválido: use de 4 a 20 letras, números ou hífen')
    .refine((value) => !INVITE_CODE_PATTERN.test(value) || VALID_INVITE_CODES.includes(value), 'Cupom não encontrado. Confira o código divulgado no Instagram da Runmind'),
  fullName: z
    .string()
    .trim()
    .min(1, 'Informe seu nome completo')
    .max(120, 'Nome muito longo')
    .refine((value) => value.split(/\s+/).length >= 2, 'Informe nome e sobrenome'),
  whatsapp: z
    .string()
    .trim()
    .min(1, 'Informe seu WhatsApp')
    .refine((value) => /^\(\d{2}\) 9\d{4}-\d{4}$/.test(value), 'Use o formato (11) 99999-9999'),
  email: z.string().trim().min(1, 'Informe seu e-mail').email('Informe um e-mail válido, como nome@email.com'),
  instagram: z
    .string()
    .trim()
    .min(1, 'Informe seu perfil no Instagram')
    .regex(/^@?[A-Za-z0-9._]{1,30}$/, 'Use apenas o @ do seu perfil, como @seuperfil'),
  consent: z.boolean().refine((value) => value, 'É preciso aceitar para continuar'),
})

export type WaitlistInput = z.input<typeof waitlistSchema>
