'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { subscribePWAInstall, triggerPWAInstall, type BeforeInstallPromptEvent } from '@/shared/lib/pwaInstall'

type Platform = 'ios' | 'android' | 'desktop'

interface InstallPWAButtonProps {
  className?: string
}

const INSTALL_STEPS: Record<Platform, string[]> = {
  ios: [
    'Abra esta página no Safari e toque em Compartilhar',
    'Escolha Adicionar à Tela de Início',
    'Toque em Adicionar',
  ],
  android: [
    'Abra esta página no Chrome e toque no menu de três pontos',
    'Escolha Instalar app ou Adicionar à tela inicial',
    'Confirme em Instalar',
  ],
  desktop: [
    'No celular, abra runmind.com.br no navegador',
    'Toque em Instalar app no topo da página',
    'Siga as instruções que aparecem na tela',
  ],
}

function detectPlatform(): Platform {
  const { userAgent, maxTouchPoints } = navigator
  // iPadOS reports itself as a Mac, so touch support tells them apart.
  if (/iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(userAgent)) return 'android'
  return 'desktop'
}

export function InstallPWAButton({ className = '' }: InstallPWAButtonProps) {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [platform, setPlatform] = useState<Platform | null>(null)

  useEffect(
    () =>
      subscribePWAInstall((nextPrompt, installed) => {
        setPrompt(nextPrompt)
        setIsInstalled(installed)
      }),
    [],
  )

  if (isInstalled) return null

  const handleInstall = async () => {
    if (prompt) {
      await triggerPWAInstall()
      return
    }
    // No native prompt available (iOS, Firefox, prompt already used):
    // explain how to install instead of hiding the button.
    setPlatform(detectPlatform())
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className={`inline-flex items-center justify-center gap-1.5 sm:gap-2.5 font-semibold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-navy ${className}`}
      >
        <DownloadArrow />
        Instalar app
      </button>

      {platform && <InstallInstructionsModal platform={platform} onClose={() => setPlatform(null)} />}
    </>
  )
}

function DownloadArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.5V10.5M4.5 7L8 10.5L11.5 7M3 13H13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function InstallInstructionsModal({ platform, onClose }: { platform: Platform; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 font-landing"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-sm bg-white p-7 text-navy"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
      >
        <h2 id="install-title" className="mb-4 font-condensed text-[32px] font-bold leading-none">
          Instale a Runmind no celular
        </h2>
        <ol className="mb-7 list-decimal space-y-2.5 pl-5 text-[17px] leading-snug">
          {INSTALL_STEPS[platform].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="min-h-[52px] w-full bg-navy font-semibold text-white"
        >
          Entendi
        </button>
      </div>
    </div>,
    document.body,
  )
}
