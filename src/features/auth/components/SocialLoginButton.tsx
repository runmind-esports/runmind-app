'use client'

import { Loader2 } from 'lucide-react'

interface SocialLoginButtonProps {
  provider: 'google' | 'strava' | 'garmin'
  onClick: () => void
  isLoading: boolean
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A11.96 11.96 0 0 0 1 12c0 1.94.46 3.77 1.18 5.27l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

function StravaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066l-2.084 4.116z" fill="white" fillOpacity="0.6"/>
      <path d="M7.463 13.828l3.159-6.243L13.78 13.828h3.564L10.622 3 3.9 13.828h3.563z" fill="white"/>
    </svg>
  )
}

function GarminIcon() {
  return (
    <svg width="20" height="20" viewBox="44 50 60 60" fill="none">
      <path d="M79.7480533,98.1753618 C79.3960533,97.8221959 78.8797867,97.7030558 78.4040533,97.8413435 C76.5608533,98.3689646 74.61952,98.6583052 72.6077867,98.6583052 C61.1325867,98.6583052 51.82912,89.4525931 51.82912,78.0959737 C51.82912,66.7393545 61.1325867,57.5336423 72.6077867,57.5336423 C84.0829867,57.5336423 93.3821867,66.7393545 93.3821867,78.0959737 C93.3821867,80.1809282 93.0664533,82.1914201 92.4797867,84.0891541 C92.32832,84.5720976 92.4477867,85.1039737 92.8104533,85.4656496 L96.3304533,88.9951796 C97.0024533,89.6674711 98.15872,89.456848 98.52352,88.5760612 C99.8589867,85.3443819 100.599253,81.8063417 100.599253,78.0959737 C100.599253,62.7928336 88.0680533,50.3916094 72.6077867,50.3916094 C57.1453867,50.3916094 44.60992,62.7928336 44.60992,78.0959737 C44.60992,93.3969865 57.1453867,105.79821 72.6077867,105.79821 C76.2045867,105.79821 79.6477867,105.125919 82.81152,103.896222 C83.7117867,103.549438 83.9400533,102.377183 83.2552533,101.687872 L79.7480533,98.1753618 Z M100.914987,101.496396 L83.8717867,84.4167899 C83.31072,83.8530011 82.39552,83.8530011 81.8344533,84.4167899 L78.88832,87.3676386 C78.3272533,87.9314274 78.3272533,88.8462542 78.88832,89.410043 L95.93152,106.48965 C96.49472,107.053438 97.4056533,107.053438 97.9688533,106.48965 L100.914987,103.538801 C101.478187,102.970757 101.478187,102.058058 100.914987,101.496396 Z M33.40352,53.4084108 L28.9917867,53.4084108 C28.14912,53.4084108 27.4664533,54.0551723 27.4664533,54.850859 L27.4664533,102.621846 C27.4664533,103.417533 28.14912,104.064294 28.9917867,104.064294 L33.40352,104.064294 C34.2440533,104.064294 34.9288533,103.417533 34.9288533,102.621846 L34.9288533,54.850859 C34.9288533,54.0551723 34.2440533,53.4084108 33.40352,53.4084108 Z" fill="white"/>
    </svg>
  )
}

const config = {
  google: {
    icon: <GoogleIcon />,
    label: 'Entrar com Google',
    loadingLabel: 'Conectando...',
    className: 'bg-white border-[1.5px] border-[rgba(20,22,46,0.09)] text-[#14162E] hover:border-[#14162E] hover:shadow-[0_2px_8px_rgba(20,22,46,0.08)]',
  },
  strava: {
    icon: <StravaIcon />,
    label: 'Entrar com Strava',
    loadingLabel: 'Conectando...',
    className: 'bg-[#FC4C02] text-white hover:opacity-90 hover:shadow-[0_2px_8px_rgba(252,76,2,0.3)]',
  },
  garmin: {
    icon: <GarminIcon />,
    label: 'Entrar com Garmin',
    loadingLabel: 'Conectando...',
    className: 'bg-[#007CC3] text-white hover:opacity-90 hover:shadow-[0_2px_8px_rgba(0,124,195,0.3)]',
  },
}

export function SocialLoginButton({ provider, onClick, isLoading }: SocialLoginButtonProps) {
  const { icon, label, loadingLabel, className } = config[provider]

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      aria-label={label}
      aria-busy={isLoading}
      className={`w-full h-12 rounded-xl text-sm font-bold font-display tracking-tight flex items-center justify-center gap-3 transition-all disabled:opacity-70 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          {loadingLabel}
        </>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
    </button>
  )
}
