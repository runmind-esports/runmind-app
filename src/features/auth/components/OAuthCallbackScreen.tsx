import styles from './OAuthCallbackScreen.module.css'

export type OAuthCallbackStatus = 'processing' | 'success' | 'error'

interface OAuthCallbackScreenProps {
  status: OAuthCallbackStatus
  /** Provider name shown while connecting, e.g. "Garmin". */
  provider: string
  /** Title once connected; defaults to "<provider> conectado!". */
  successTitle?: string
  errorMessage?: string
  errorActionLabel?: string
  onErrorAction?: () => void
}

/**
 * Full-screen page shown in the browser while an OAuth provider hands the
 * user back to RunMind (Garmin, Strava, Google callbacks). Minimal "pulse"
 * look: the RunMind mark with a heartbeat ring, one title, one line.
 * Light or dark follows the app theme (`dark` class on <html>).
 */
export function OAuthCallbackScreen({
  status,
  provider,
  successTitle,
  errorMessage,
  errorActionLabel,
  onErrorAction,
}: OAuthCallbackScreenProps) {
  return (
    <main className="min-h-screen bg-white text-[#14162E] dark:bg-[#0B0C1D] dark:text-[#F2F3F7] font-body flex flex-col items-center px-8 pb-10">
      <div className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-[360px]">
        <div className="relative w-16 h-16">
          {status === 'processing' && (
            <>
              <div aria-hidden="true" className={`absolute inset-0 rounded-full border-2 border-[#00DB4D] ${styles.ring}`} />
              <div aria-hidden="true" className={`absolute inset-0 rounded-full border-2 border-[#00DB4D] ${styles.ringDelayed}`} />
            </>
          )}
          <img
            src="/brand/runmind-logo.svg"
            alt="RunMind"
            width={64}
            height={64}
            className="absolute inset-0 w-16 h-16 rounded-full"
          />
          {status === 'success' && (
            <span aria-hidden="true" className="absolute -right-1 -bottom-1 w-7 h-7 rounded-full bg-[#00DB4D] border-[3px] border-white dark:border-[#0B0C1D] flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M5 12L10 17L20 7" stroke="#0B0C1D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
          {status === 'error' && (
            <span aria-hidden="true" className="absolute -right-1 -bottom-1 w-7 h-7 rounded-full bg-[#DC2626] dark:bg-[#FF4D4D] border-[3px] border-white dark:border-[#0B0C1D] flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                <path d="M6 18L18 6M6 6L18 18" stroke="white" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          )}
        </div>

        <div role="status" aria-live="polite" className="mt-11">
          {status === 'processing' && (
            <>
              <h1 className="font-display font-semibold text-xl leading-snug">Conectando com {provider}</h1>
              <p className="mt-1.5 text-[15px] text-[#6B7088] dark:text-[#9296B3]">Só um instante.</p>
            </>
          )}
          {status === 'success' && (
            <>
              <h1 className="font-display font-semibold text-xl leading-snug">{successTitle ?? `${provider} conectado!`}</h1>
              <p className="mt-1.5 text-[15px] text-[#6B7088] dark:text-[#9296B3]">Redirecionando…</p>
            </>
          )}
          {status === 'error' && (
            <>
              <h1 className="font-display font-semibold text-xl leading-snug">Erro na conexão</h1>
              {errorMessage && <p className="mt-1.5 text-[15px] text-[#6B7088] dark:text-[#9296B3]">{errorMessage}</p>}
            </>
          )}
        </div>

        {status === 'error' && onErrorAction && errorActionLabel && (
          <button
            type="button"
            onClick={onErrorAction}
            className="mt-8 w-full h-12 rounded-xl bg-[#00DB4D] text-[#0B0C1D] text-[15px] font-bold transition-colors hover:bg-[#00C244]"
          >
            {errorActionLabel}
          </button>
        )}
      </div>

      {status !== 'error' && <p className="text-xs text-[#6B7088] dark:text-[#9296B3]">Não feche esta página</p>}
    </main>
  )
}
