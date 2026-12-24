import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from '@/shared/providers/ThemeProvider'
import { QueryProvider } from '@/shared/providers/QueryProvider'
import { RegisterSW } from '@/components/RegisterSW'
import './globals.css'

export const metadata: Metadata = {
  title: 'Runmind: seu treinador de corrida no WhatsApp',
  description: 'Plano de corrida criado e acompanhado por treinador profissional, ajustado aos dados do seu relógio.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Runmind',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.svg',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#14162E',
}

// Applies the right theme class before the page paints, so there's no
// flash of the wrong theme while React hydrates. Mirrors the resolution
// order in src/shared/hooks/useTheme.ts: an explicit saved preference
// wins, otherwise follow the OS setting.
const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('runmind-theme');var d=s==='dark'||(s!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased overflow-hidden">
        <RegisterSW />
        <QueryProvider>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
