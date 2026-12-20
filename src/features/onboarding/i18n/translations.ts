export const translations = {
  ptBR: {
    welcome: {
      greeting: 'Olá, {name}!',
      subtitle: 'Vamos configurar seu perfil de corredor em menos de 2 minutos.',
      nameLabel: 'Seu nome',
      namePlaceholder: 'Como quer ser chamado?',
      cta: 'Continuar',
      nameRequired: 'Por favor, informe seu nome',
    },
    questions: {
      goal: {
        question: 'Qual e o seu objetivo principal?',
        options: [
          'Correr 5km',
          'Correr 10km',
          'Correr 21km',
          'Correr 42km',
          'Melhorar tempo nos 5km',
          'Melhorar tempo nos 10km',
          'Melhorar tempo nos 21km',
          'Melhorar tempo nos 42km',
        ],
      },
      teste3km: {
        question: 'Qual foi o seu tempo no teste de 3km?',
        hint: 'Corra 3km no seu ritmo mais forte possível e digite o tempo total. É esse resultado que define seu grupo de treino.',
        skipLabel: 'Ainda não fiz o teste',
      },
    },
    navigation: {
      next: 'Continuar',
      back: 'Voltar',
      submit: 'Finalizar perfil',
      progress: 'Pergunta {n} de 2',
    },
    states: {
      submitting: 'Salvando seu perfil...',
      error: 'Erro ao salvar perfil. Tente novamente.',
      selectionRequired: 'Selecione uma opcao para continuar',
    },
    options: {
      yes: 'Sim',
      no: 'Nao',
      minutes: 'Minutos',
      seconds: 'Segundos',
    },
    planilha: {
      heading: 'Seu plano esta pronto!',
      subtitle: 'Sua planilha personalizada foi gerada com sucesso. Baixe agora e comece a treinar!',
      downloadCta: 'Baixar minha planilha',
      chatCta: 'Ir para o chat',
      loading: 'Gerando sua planilha...',
      error: 'Erro ao gerar planilha. Tente novamente.',
    },
    success: {
      title: 'Perfil salvo!',
      subtitle: 'Seu coach de IA esta pronto. Onde voce quer continuar?',
      whatsappHint: 'Fala com o coach agora mesmo no WhatsApp',
      webCta: 'Continuar no navegador',
      planLoading: 'Montando seu plano...',
      planLabel: 'Seu grupo',
      planCta: 'Ver plano completo',
      planPending: 'Seu plano está quase pronto — a Kili avisa assim que estiver disponível.',
    },
  },
  en: {
    welcome: {
      greeting: 'Hi, {name}!',
      subtitle: "Let's set up your runner profile in less than 2 minutes.",
      nameLabel: 'Your name',
      namePlaceholder: 'What should we call you?',
      cta: 'Continue',
      nameRequired: 'Please enter your name',
    },
    questions: {
      goal: {
        question: 'What is your main goal?',
        options: [
          'Run 5km',
          'Run 10km',
          'Run 21km',
          'Run 42km',
          'Improve 5km time',
          'Improve 10km time',
          'Improve 21km time',
          'Improve 42km time',
        ],
      },
      teste3km: {
        question: 'What was your time on the 3km test?',
        hint: 'Run 3km at your strongest effort and enter the total time. This result defines your training group.',
        skipLabel: "I haven't done the test yet",
      },
    },
    navigation: {
      next: 'Continue',
      back: 'Back',
      submit: 'Finish profile',
      progress: 'Question {n} of 2',
    },
    states: {
      submitting: 'Saving your profile...',
      error: 'Error saving profile. Please try again.',
      selectionRequired: 'Select an option to continue',
    },
    options: {
      yes: 'Yes',
      no: 'No',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    planilha: {
      heading: 'Your plan is ready!',
      subtitle: 'Your personalized spreadsheet has been generated. Download it now and start training!',
      downloadCta: 'Download my spreadsheet',
      chatCta: 'Go to chat',
      loading: 'Generating your spreadsheet...',
      error: 'Error generating spreadsheet. Try again.',
    },
    success: {
      title: 'Profile saved!',
      subtitle: 'Your AI coach is ready. Where do you want to continue?',
      whatsappHint: 'Talk to your coach right now on WhatsApp',
      webCta: 'Continue in the browser',
      planLoading: 'Putting your plan together...',
      planLabel: 'Your group',
      planCta: 'See full plan',
      planPending: "Your plan is almost ready — Kili will let you know when it's available.",
    },
  },
}

export type OnboardingTranslations = typeof translations.ptBR

export function getTranslations(): OnboardingTranslations {
  if (typeof navigator === 'undefined') return translations.ptBR
  const lang = navigator.language
  if (lang.startsWith('en')) return translations.en
  return translations.ptBR
}
