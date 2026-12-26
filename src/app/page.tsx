import { headers } from 'next/headers'
import { LandingPage } from '@/features/landing'
import { isProductionHost } from '@/shared/lib/frontendHost'

// Kept out of the visible footer, but still present as structured data --
// the WhatsApp Business portfolio verification (Meta) and other automated
// checks scrape the homepage for the registered CNPJ.
const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Runmind',
  taxID: '68.235.622/0001-32',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'São Paulo',
    addressRegion: 'SP',
    addressCountry: 'BR',
  },
}

export default function Page() {
  const host = headers().get('host')
  const showLogin = !isProductionHost(host)

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
      />
      <LandingPage showLogin={showLogin} />
    </>
  )
}
