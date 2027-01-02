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
      fitness: {
        question: 'Como Você avalia seu condicionamento fisico?',
        labels: ['Sedentario', 'Pouco ativo', 'Moderado', 'Ativo', 'Muito ativo'],
      },
      running: {
        question: 'Você já corre regularmente?',
        options: ['Ate 5km', 'Ate 10km', '11 a 20km', '21 a 30km', 'Mais de 30km'],
      },
      trainingContext: {
        question: 'Como você treina hoje?',
        options: [
          'Sozinho, por conta própria',
          'Com uma assessoria esportiva',
          'Com um treinador particular',
          'Com um grupo ou clube de corrida',
        ],
        detailsLabel: 'Qual assessoria? (opcional)',
        detailsPlaceholder: 'Ex: nome da assessoria e cidade',
      },
      raced: {
        question: 'Ja participou de alguma prova oficial?',
      },
      teste3kmIntro: {
        question: 'Último passo: o teste de 3 km',
        hint: 'É com o seu tempo nos 3 km que o treinador define o seu nível e monta o seu plano. Sem esse resultado, o plano fica pendente.',
        steps: [
          'Percorra 3 km no melhor ritmo que você conseguir.',
          'Vale correr forte, alternar corrida e caminhada ou caminhar. O importante é completar os 3 km.',
        ],
        healthNote: 'Se você tem lesão, dor, alguma condição de saúde ou está parado há muito tempo, fale com um médico antes de fazer o teste no seu máximo.',
        healthAck: 'Li o aviso e estou ciente da minha condição física para fazer o teste.',
        doneCta: 'Já fiz o teste',
        laterCta: 'Vou fazer depois',
        laterHint: 'Sem problema. Quando fizer, registre o tempo em Plano de treino, no menu.',
      },
      teste3km: {
        question: 'Qual foi o seu tempo no teste de 3 km?',
        hint: 'Digite o tempo total de um teste recente, feito nos últimos dias.',
        skipLabel: 'Ainda não fiz o teste',
      },
      days: {
        question: 'Quantos dias por semana voce pode treinar?',
        options: ['2 dias', '3 dias', '4 dias', '5 ou mais dias'],
      },
      otherActivities: {
        question: 'Você pratica outras atividades físicas?',
        hint: 'Selecione todas que pratica (ou nenhuma)',
        options: ['Ciclismo', 'Natação', 'Musculação', 'Funcional', 'Yoga / Pilates', 'Caminhada', 'Trilha', 'Capoeira', 'Futebol', 'Outro'],
      },
      injury: {
        question: 'Possui alguma lesão ou restrição médica?',
        detailsLabel: 'Conta um pouco sobre a lesão',
        detailsPlaceholder: 'Ex: dor no joelho direito há 2 meses, em fisioterapia, libera corrida leve…',
      },
      strength: {
        question: 'Quer incluir treinos de forca na planilha?',
      },
    },
    navigation: {
      next: 'Continuar',
      back: 'Voltar',
      submit: 'Finalizar perfil',
      progress: 'Pergunta {n} de {total}',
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
      fitness: {
        question: 'How do you rate your fitness level?',
        labels: ['Sedentary', 'Slightly active', 'Moderate', 'Active', 'Very active'],
      },
      running: {
        question: 'Do you already run regularly?',
        options: ['Up to 5km', 'Up to 10km', '11 to 20km', '21 to 30km', '+30km'],
      },
      trainingContext: {
        question: 'How do you train today?',
        options: [
          'On my own',
          'With a running coaching group',
          'With a personal coach',
          'With a running club or crew',
        ],
        detailsLabel: 'Which coaching group? (optional)',
        detailsPlaceholder: 'E.g. group name and city',
      },
      raced: {
        question: 'Have you participated in any official race?',
      },
      teste3kmIntro: {
        question: 'Last step: the 3 km test',
        hint: 'Your coach uses your 3 km time to set your level and build your plan. Without it, your plan stays pending.',
        steps: [
          'Cover 3 km at the best pace you can manage.',
          'Running hard, mixing running and walking, or walking all count. What matters is finishing the 3 km.',
        ],
        healthNote: 'If you have an injury, pain, a health condition or have been inactive for a long time, talk to a doctor before doing the test at full effort.',
        healthAck: 'I have read the notice and I am aware of my physical condition to take the test.',
        doneCta: 'I already did the test',
        laterCta: 'I will do it later',
        laterHint: 'No problem. Once you do it, log your time under Training plan in the menu.',
      },
      teste3km: {
        question: 'What was your time on the 3 km test?',
        hint: 'Enter the total time of a recent test, done in the last few days.',
        skipLabel: "I haven't done the test yet",
      },
      days: {
        question: 'How many days per week can you train?',
        options: ['2 days', '3 days', '4 days', '5+ days'],
      },
      otherActivities: {
        question: 'Do you practice other physical activities?',
        hint: 'Select all that apply (or none)',
        options: ['Cycling', 'Swimming', 'Weight training', 'Functional', 'Yoga / Pilates', 'Walking', 'Trail', 'Capoeira', 'Soccer', 'Other'],
      },
      injury: {
        question: 'Do you have any injury or medical restriction?',
        detailsLabel: 'Tell us a bit about the injury',
        detailsPlaceholder: 'E.g. right knee pain for 2 months, in physio, light runs allowed…',
      },
      strength: {
        question: 'Want to include strength training in your plan?',
      },
    },
    navigation: {
      next: 'Continue',
      back: 'Back',
      submit: 'Finish profile',
      progress: 'Question {n} of {total}',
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
  },
}

export type OnboardingTranslations = typeof translations.ptBR

export function getTranslations(): OnboardingTranslations {
  if (typeof navigator === 'undefined') return translations.ptBR
  const lang = navigator.language
  if (lang.startsWith('en')) return translations.en
  return translations.ptBR
}
