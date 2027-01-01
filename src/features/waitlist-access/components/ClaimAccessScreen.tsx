'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Flag } from 'lucide-react'
import { WaitlistModal } from '@/features/waitlist'
import { runmidApiClient, tokenStorage } from '@/shared/lib/apiClient'
import { accessApi } from '../services/accessApi'

type View = 'form' | 'notListed' | 'success'

// After a login whose account is still pending (the "primeiro pelotão"
// gate), the runner confirms their place with the invite code and the
// e-mail they typed in the waitlist form. Web login is Strava-only and
// Strava sends no e-mail, so every new web account passes through here.
export function ClaimAccessScreen() {
  const router = useRouter()
  const [view, setView] = useState<View>('form')
  const [inviteCode, setInviteCode] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false)
  const [username, setUsername] = useState<string | null>(null)

  useEffect(() => {
    if (!tokenStorage.getAccessToken()) {
      router.replace('/')
      return
    }
    setUsername(tokenStorage.getUsername())
    // Already admitted (or the gate is open): nothing to confirm here.
    accessApi
      .getAccess()
      .then((access) => {
        if (access.status === 'active') goToApp()
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const goToApp = async () => {
    try {
      await runmidApiClient.get('/api/v1/training/profile')
      router.replace('/chat')
    } catch {
      router.replace('/onboarding')
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!inviteCode.trim() || !email.trim()) {
      setError('Informe o código convite e o e-mail do formulário.')
      return
    }
    setError(null)
    setIsSubmitting(true)
    try {
      await accessApi.claim({ inviteCode, email })
      setView('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível confirmar agora. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLogout = () => {
    tokenStorage.clearTokens()
    router.replace('/')
  }

  const fieldClass = `h-[46px] w-full rounded-xl border-[1.5px] px-3.5 text-[15px] font-medium text-[#14162E] outline-none focus:border-[#00DB4D] ${
    error ? 'border-red-500' : 'border-[#DADCE5]'
  }`

  return (
    <div className="min-h-screen bg-[#14162E] flex flex-col">
      <header className="h-[72px] px-5 sm:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-white font-display font-bold text-[19px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/runmind-logo.svg" alt="" width={30} height={30} className="h-[30px] w-[30px]" />
          Runmind
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="h-10 px-4 rounded-full border border-white/20 text-sm font-semibold text-[#E4E4E7] hover:bg-white/5 transition-colors"
        >
          Sair
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-[440px] bg-white rounded-[20px] p-7 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
          {view === 'form' && (
            <form onSubmit={handleSubmit} noValidate>
              {username && (
                <div className="flex items-center gap-2.5 bg-[#F5F6F7] rounded-xl px-3 py-2.5 mb-5">
                  <span className="w-7 h-7 rounded-full bg-[#FC4C02] text-white text-xs font-extrabold flex items-center justify-center uppercase">
                    {username.slice(0, 2)}
                  </span>
                  <span className="text-[13px] text-[#414563] leading-snug">
                    Conectado com o Strava como <strong className="text-[#14162E]">{username}</strong>
                  </span>
                </div>
              )}
              <h1 className="font-display font-bold text-[22px] leading-snug text-[#14162E] mb-2">
                Confirme seu lugar no primeiro pelotão
              </h1>
              <p className="text-sm leading-relaxed text-[#5A5F7A] mb-5">
                O Runmind está liberado só para quem preencheu o formulário. Use o código convite e o e-mail
                que você informou lá.
              </p>

              <div className="flex flex-col gap-3.5">
                <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14162E]">
                  Código convite
                  <input
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="characters"
                    className={`${fieldClass} uppercase tracking-wide`}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-bold text-[#14162E]">
                  E-mail do formulário
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className={fieldClass}
                  />
                </label>
              </div>

              {error && (
                <div role="alert" className="mt-3.5 p-3 bg-red-50 rounded-xl text-[13px] leading-snug text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 w-full h-[50px] rounded-full bg-[#00DB4D] hover:bg-[#00C244] text-[#14162E] text-[15px] font-extrabold transition-colors disabled:opacity-60"
              >
                {isSubmitting ? 'Confirmando...' : 'Confirmar e entrar'}
              </button>

              <p className="mt-5 pt-4 border-t border-[#EEEFF2] text-[13px] text-[#5A5F7A] text-center">
                Não está na lista?{' '}
                <button
                  type="button"
                  onClick={() => setView('notListed')}
                  className="font-bold text-[#00B836] hover:text-[#009A2D]"
                >
                  Entre para a lista de espera
                </button>
              </p>
            </form>
          )}

          {view === 'notListed' && (
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F1F2F6] flex items-center justify-center mx-auto mb-[18px]">
                <Flag className="w-6 h-6 text-[#14162E]" />
              </div>
              <h1 className="font-display font-bold text-[22px] leading-snug text-[#14162E] mb-2.5">
                O Runmind está liberado para o primeiro pelotão
              </h1>
              <p className="text-sm leading-relaxed text-[#5A5F7A] mb-6">
                Por enquanto, só quem entrou na lista pelo formulário cria conta. Entre na lista de espera e
                avisamos quando abrir sua vaga.
              </p>
              <button
                type="button"
                onClick={() => setIsWaitlistOpen(true)}
                className="w-full h-[50px] rounded-full bg-[#00DB4D] hover:bg-[#00C244] text-[#14162E] text-[15px] font-extrabold transition-colors"
              >
                Entrar para a lista de espera
              </button>
              <button
                type="button"
                onClick={() => setView('form')}
                className="mt-2.5 h-11 text-[13px] font-bold text-[#00B836] hover:text-[#009A2D]"
              >
                Já preenchi o formulário
              </button>
            </div>
          )}

          {view === 'success' && (
            <div className="text-center py-3">
              <div className="w-14 h-14 rounded-full bg-[rgba(0,219,77,0.12)] flex items-center justify-center mx-auto mb-[18px]">
                <Check className="w-6 h-6 text-[#00B836]" />
              </div>
              <h1 className="font-display font-bold text-[22px] text-[#14162E] mb-2">Bem-vindo ao primeiro pelotão!</h1>
              <p className="text-sm leading-relaxed text-[#5A5F7A] mb-6">Seu acesso está liberado. Vamos montar seu plano.</p>
              <button
                type="button"
                onClick={goToApp}
                className="w-full h-[50px] rounded-full bg-[#00DB4D] hover:bg-[#00C244] text-[#14162E] text-[15px] font-extrabold transition-colors"
              >
                Começar
              </button>
            </div>
          )}
        </div>
      </main>

      <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
    </div>
  )
}
