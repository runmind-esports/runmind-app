import { z } from 'zod'

export const waitlistSchema = z.object({
  inviteCode: z.string().trim().max(40, 'Código muito longo'),
  fullName: z.string().trim().min(3, 'Informe seu nome completo').max(120, 'Nome muito longo'),
  whatsapp: z
    .string()
    .trim()
    .refine((value) => {
      const digits = value.replace(/\D/g, '')
      return digits.length >= 10 && digits.length <= 13
    }, 'Informe um WhatsApp com DDD'),
  email: z.string().trim().email('Informe um e-mail válido'),
  instagram: z
    .string()
    .trim()
    .max(31, 'Perfil muito longo')
    .regex(/^@?[A-Za-z0-9._]*$/, 'Use apenas o @ do seu perfil'),
  consent: z.boolean().refine((value) => value, 'É preciso aceitar para continuar'),
})

export type WaitlistInput = z.infer<typeof waitlistSchema>
