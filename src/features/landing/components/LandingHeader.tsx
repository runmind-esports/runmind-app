'use client'

import Link from 'next/link'

interface LandingHeaderProps {
  // Absent on the public production domain, where the page is
  // waitlist-only and there is no "Entrar" button to wire up.
  onOpenLogin?: () => void
  onOpenWaitlist: () => void
  isFull: boolean
}

const NAV_LINKS = [
  { label: 'Como funciona', href: '#how' },
  { label: 'Planos', href: '#plans' },
  { label: 'Dúvidas', href: '#faq' },
  { label: 'Quem somos', href: '#about' },
]

export function LandingHeader({ onOpenLogin, onOpenWaitlist, isFull }: LandingHeaderProps) {
  return (
    <div className="h-[calc(74px+env(safe-area-inset-top,0px))]">
      <header className="fixed inset-x-0 top-0 z-50 bg-white pt-[env(safe-area-inset-top,0px)]">
        <div className="flex h-[74px] items-center gap-2 px-4 sm:gap-4 sm:px-5 lg:gap-9 lg:px-[58px]">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold sm:gap-2.5 sm:text-xl lg:text-[22px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/runmind-logo.svg" alt="" width={36} height={36} className="h-7 w-7 sm:h-9 sm:w-9" />
            Runmind
          </Link>

          <nav aria-label="Principal" className="hidden gap-7 text-[17px] font-medium lg:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:underline hover:underline-offset-4">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-4">
            {onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="min-h-[46px] px-1.5 text-[15px] sm:px-2 sm:text-[17px] font-medium hover:underline hover:underline-offset-4"
              >
                Entrar
              </button>
            )}
            <button
              type="button"
              onClick={onOpenWaitlist}
              className="min-h-[46px] whitespace-nowrap bg-[#00DB4D] px-2.5 text-[15px] font-semibold text-navy hover:bg-[#00C244] sm:px-5 sm:text-[17px]"
            >
              {isFull ? 'Lista de espera' : 'Inscreva-se'}
            </button>
          </div>
        </div>
      </header>
    </div>
  )
}
