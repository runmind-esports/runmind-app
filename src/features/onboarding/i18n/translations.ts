export const translations = {
  ptBR: {
    locale: 'pt-BR',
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
      raced: {
        question: 'Ja participou de alguma prova oficial?',
      },
      teste3km: {
        question: 'Qual foi o seu tempo no teste de 3km?',
        hint: 'Corra 3km no seu ritmo mais forte possível e digite o tempo total. Precisa ser um teste recente (não vale um resultado de meses atrás) — é esse resultado que gera o seu plano de treino. Sem ele, seu plano fica pendente até você completar o teste.',
        skipLabel: 'Ainda não fiz o teste',
      },
      walkedInTest: {
        question: 'Você caminhou durante o teste de 3 km?',
        hint: 'Tudo bem se caminhou. Nesse caso, seus treinos começam guiados pelo esforço, não pelo ritmo.',
      },
      longestRun30d: {
        question: 'Qual foi a sua maior corrida nos últimos 30 dias?',
        hint: 'O tempo total, em minutos. Se não lembrar, tudo bem.',
        skipLabel: 'Não sei',
      },
      days: {
        question: 'Quantos dias por semana voce pode treinar?',
        options: ['2 dias', '3 dias', '4 dias', '5 ou mais dias'],
      },
      availableDays: {
        question: 'Em quais dias da semana você está livre para correr?',
        hint: 'Deixe marcados todos os dias em que dá para correr. A gente escolhe os melhores, bem espaçados ao longo da semana.',
        dayNames: ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'],
        count: '{free} dias livres · vamos usar {runs} deles nos seus treinos',
        min: 'Selecione pelo menos 3 dias para continuar',
      },
      planStart: {
        question: 'Quando você quer começar seu plano?',
        hint: 'Escolha a melhor data para começar. Dá para mudar depois.',
        nowLabel: 'Agora',
        pickLabel: 'Escolher uma data',
        pickHint: 'Até 4 semanas a partir de hoje',
        startsOn: 'Seu plano começa na {date}',
        note: 'O plano sempre começa numa segunda-feira, nunca antes da data escolhida.',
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
    locale: 'en-US',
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
      raced: {
        question: 'Have you participated in any official race?',
      },
      teste3km: {
        question: 'What was your time on the 3km test?',
        hint: "Run 3km at your strongest effort and enter the total time. It needs to be a recent test (a result from months ago won't do) — this is what generates your training plan. Without it, your plan stays pending until you complete the test.",
        skipLabel: "I haven't done the test yet",
      },
      walkedInTest: {
        question: 'Did you walk during the 3km test?',
        hint: "It's fine if you did. In that case your workouts start guided by effort, not pace.",
      },
      longestRun30d: {
        question: 'What was your longest run in the last 30 days?',
        hint: "Total time, in minutes. It's fine if you don't remember.",
        skipLabel: "I don't know",
      },
      days: {
        question: 'How many days per week can you train?',
        options: ['2 days', '3 days', '4 days', '5+ days'],
      },
      availableDays: {
        question: 'Which days of the week are you free to run?',
        hint: "Keep every day you can run checked. We'll pick the best ones, well spread over the week.",
        dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        count: '{free} free days · we will use {runs} of them for your runs',
        min: 'Select at least 3 days to continue',
      },
      planStart: {
        question: 'When do you want to start your plan?',
        hint: 'Pick the best date to start. You can change it later.',
        nowLabel: 'Now',
        pickLabel: 'Pick a date',
        pickHint: 'Up to 4 weeks from today',
        startsOn: 'Your plan starts on {date}',
        note: 'Plans always start on a Monday, never before the chosen date.',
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
