export const translations = {
  ptBR: {
    title: 'Dispositivo WhatsApp',
    description: 'Gerencie o número vinculado para receber mensagens do seu coach.',
    statusLinked: 'Vinculado',
    labelPhone: 'Número de telefone',
    placeholderPhone: '+55 11 91234-5678',
    sendCodeButton: 'Enviar código',
    awaitingCodeDescription: 'Enviamos um código por WhatsApp para o número informado.',
    labelCode: 'Código de verificação',
    placeholderCode: '123456',
    verifyButton: 'Verificar',
    resendCode: 'Reenviar código',
    changeNumber: 'Trocar número',
    unlinkButton: 'Desvincular',
    linkedSincePrefix: 'Vinculado desde ',
    modalTitle: 'Tem certeza que deseja desvincular este número?',
    modalDescription: 'Você pode vincular novamente quando quiser.',
    confirmButton: 'Desvincular',
    cancelButton: 'Cancelar',
    reauthTitle: 'Confirme sua identidade',
    reauthGoogleButton: 'Continuar com Google',
    reauthStravaButton: 'Continuar com Strava',
    loadingStatus: 'Carregando status do dispositivo...',
    errorRateLimited: 'Muitos códigos solicitados. Tente novamente em alguns minutos.',
    errorDeviceAlreadyLinked:
      'Você já tem um dispositivo vinculado. Desvincule antes de adicionar um novo número.',
    errorInvalidCode: 'Código inválido. Verifique e tente novamente.',
    errorReauthRequired:
      'Por segurança, confirme sua identidade continuando com Google ou Strava.',
    errorGeneric: 'Algo deu errado. Tente novamente.',
  },
  en: {
    title: 'WhatsApp Device',
    description: 'Manage the phone number linked to receive messages from your coach.',
    statusLinked: 'Linked',
    labelPhone: 'Phone number',
    placeholderPhone: '+1 555 123-4567',
    sendCodeButton: 'Send code',
    awaitingCodeDescription: 'We sent a code via WhatsApp to the number you entered.',
    labelCode: 'Verification code',
    placeholderCode: '123456',
    verifyButton: 'Verify',
    resendCode: 'Resend code',
    changeNumber: 'Change number',
    unlinkButton: 'Unlink',
    linkedSincePrefix: 'Linked since ',
    modalTitle: 'Are you sure you want to unlink this number?',
    modalDescription: 'You can link it again anytime.',
    confirmButton: 'Unlink',
    cancelButton: 'Cancel',
    reauthTitle: 'Confirm your identity',
    reauthGoogleButton: 'Continue with Google',
    reauthStravaButton: 'Continue with Strava',
    loadingStatus: 'Loading device status...',
    errorRateLimited: 'Too many codes requested. Try again in a few minutes.',
    errorDeviceAlreadyLinked: 'You already have a linked device. Unlink it before adding a new number.',
    errorInvalidCode: 'Invalid code. Check and try again.',
    errorReauthRequired: 'For your security, confirm your identity by continuing with Google or Strava.',
    errorGeneric: 'Something went wrong. Please try again.',
  },
}

export type WhatsAppDeviceTranslations = typeof translations.ptBR

/**
 * Returns the static pt-BR dictionary by design: the authenticated app
 * shell does not yet expose a LanguageProvider, so we mirror the same
 * signature used by other features (see
 * src/features/whatsapp-cta/i18n/translations.ts and
 * src/features/onboarding/i18n/translations.ts). When a global locale
 * context is added, swap the body to honor it.
 */
export function getTranslations(): WhatsAppDeviceTranslations {
  return translations.ptBR
}
