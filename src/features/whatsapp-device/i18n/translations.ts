export const translations = {
  ptBR: {
    title: 'Dispositivo WhatsApp',
    description: 'Gerencie o número vinculado para receber mensagens do seu coach.',
    statusLinked: 'Vinculado',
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
    errorReauthRequired:
      'Por segurança, confirme sua identidade continuando com Google ou Strava.',
    errorGeneric: 'Algo deu errado. Tente novamente.',
    reauthEmailDescription:
      'Enviamos um código de 6 dígitos para o seu email. Digite abaixo para confirmar e desvincular o número.',
    codeInputPlaceholder: '000000',
    resendCodeButton: 'Reenviar código',
    resendCodeCooldownPrefix: 'Reenviar em ',
    sendingCodeLabel: 'Enviando código...',
    verifyingCodeLabel: 'Confirmando...',
    verifyButton: 'Confirmar código',
    errorInvalidCode: 'Código inválido ou expirado. Solicite um novo código.',
    errorEmailSendFailed: 'Não conseguimos enviar o código agora. Tente novamente.',
    retryButton: 'Tentar novamente',
    errorReauthRequiredNoEmail:
      'Não encontramos um email cadastrado na sua conta. Por segurança, confirme sua identidade continuando com Google ou Strava.',
  },
  en: {
    title: 'WhatsApp Device',
    description: 'Manage the phone number linked to receive messages from your coach.',
    statusLinked: 'Linked',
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
    errorReauthRequired: 'For your security, confirm your identity by continuing with Google or Strava.',
    errorGeneric: 'Something went wrong. Please try again.',
    reauthEmailDescription:
      'We sent a 6-digit code to your email. Enter it below to confirm and unlink the number.',
    codeInputPlaceholder: '000000',
    resendCodeButton: 'Resend code',
    resendCodeCooldownPrefix: 'Resend in ',
    sendingCodeLabel: 'Sending code...',
    verifyingCodeLabel: 'Confirming...',
    verifyButton: 'Confirm code',
    errorInvalidCode: 'Invalid or expired code. Request a new one.',
    errorEmailSendFailed: "We couldn't send the code right now. Please try again.",
    retryButton: 'Try again',
    errorReauthRequiredNoEmail:
      "We couldn't find an email on your account. For your security, confirm your identity by continuing with Google or Strava.",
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
