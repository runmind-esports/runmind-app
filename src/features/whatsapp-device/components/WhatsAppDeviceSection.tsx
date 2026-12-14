'use client'

import { getTranslations } from '../i18n/translations'
import { WhatsAppDeviceCard } from './WhatsAppDeviceCard'

export function WhatsAppDeviceSection() {
  const t = getTranslations()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-semibold text-lg text-foreground mb-1">
          {t.title}
        </h2>
        <p className="text-sm text-foreground-muted">{t.description}</p>
      </div>

      <div className="space-y-3">
        <WhatsAppDeviceCard />
      </div>
    </div>
  )
}
