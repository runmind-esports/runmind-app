import Link from 'next/link'

// Google OAuth review requires a visible privacy policy link on the
// homepage.
export function LandingFooter() {
  return (
    <footer className="flex flex-wrap gap-x-8 gap-y-3 px-5 py-9 text-base text-[#4A4D63] lg:px-[58px]">
      <p className="w-full lg:w-auto lg:flex-1">
        © 2026 Runmind. São Paulo, SP, Brasil. Dados via Strava.
      </p>
      <Link href="/privacy" className="underline">Política de privacidade</Link>
      <Link href="/terms" className="underline">Termos de uso</Link>
      <Link href="/data-deletion" className="underline">Exclusão de dados</Link>
      <a href="mailto:atendimento@runmind.com.br" className="underline">atendimento@runmind.com.br</a>
    </footer>
  )
}
