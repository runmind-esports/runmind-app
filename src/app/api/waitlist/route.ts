import { NextResponse } from 'next/server'
import { waitlistSchema } from '@/features/waitlist/schemas/waitlist.schema'

// Forwards sign-ups to WAITLIST_WEBHOOK_URL (e.g. a Zapier catch hook that creates the HubSpot contact).
// The URL stays on the server so it is never exposed in the browser bundle.
export async function POST(request: Request) {
  const webhookUrl = process.env.WAITLIST_WEBHOOK_URL
  if (!webhookUrl) {
    console.error('Error joining waitlist: WAITLIST_WEBHOOK_URL is not set')
    return NextResponse.json({ error: 'Inscrições indisponíveis no momento.' }, { status: 503 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const parsed = waitlistSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const { inviteCode, fullName, whatsapp, email, instagram } = parsed.data
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inviteCode: inviteCode.toUpperCase(),
        fullName,
        whatsapp: whatsapp.replace(/\D/g, ''),
        email: email.toLowerCase(),
        instagram: instagram ? `@${instagram.replace(/^@/, '')}` : '',
        consentAt: new Date().toISOString(),
        source: 'landing-primeiro-pelotao',
      }),
    })
    if (!response.ok) throw new Error(`Webhook responded ${response.status}`)
  } catch (error) {
    console.error('Error joining waitlist:', error)
    return NextResponse.json({ error: 'Não foi possível enviar agora. Tente novamente.' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
