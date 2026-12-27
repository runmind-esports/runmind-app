# Componentes — app RunMind em Flutter

Fontes: `inception/requirements-analysis/requirements.md` (FR1–FR12, NFR1–NFR10), `inception/user-stories/stories.md` (US1.1–US12.1), o app atual em `aidlc/spaces/default/codekb/runmid-app/architecture.md` e `component-inventory.md`, `inception/practices-discovery/team-practices.md` e as respostas Q1–Q8 de `domain-design-questions.md`. Endpoints conferidos no código do `runmid-api` (backend congelado, C-T1). As decisões estão em `decisions.md` (ADR-001 a ADR-010).

Um componente aqui é código que o time escreve no `runmind-app-flutter`. Servidores, lojas, provedores OAuth e pacotes são dependências externas. Topologia, stack e padrões de NFR ficam para Units Generation e as etapas seguintes.

**Mudanças de escopo vindas desta etapa** (corrigem requisitos e histórias, ver ADR-007 e ADR-008):

- Saúde (HealthKit e Health Connect) sai da v1 [Q7]: FR8.2, a parte de Saúde de FR3.3 e FR8.4, NFR3, AC8.1.2 e AC8.1.3. Ficam Strava e Garmin.
- Sem migração do Capacitor, porque ainda não há usuários [Q8]: saem FR2.8 e AC2.1.6 (aviso W14) e a restauração automática do primeiro login (parte de FR9.4 e AC9.1.3). "Restaurar compras" manual fica.
- FR7.2 passa a dizer: a lista de atividades vem do `runmid-api`, e o detalhe vem da API do Strava com o token curto do `runmid-api` [Q4].

## Catálogo

```yaml
components:
  - name: AppShell
    summary: Entrada do app, sabores, navegação, guarda de rotas e telas globais.
    behaviour: >
      Monta o app por sabor (prod, staging com a faixa STAGING em todas as telas) e o roteador.
      Sem sessão, só Login fica acessível. Com sessão e sem perfil de treino, só Onboarding.
      Com perfil, a tela inicial é o Chat, e o menu lateral leva a Chat, Plano de treino, Treino,
      Eventos e Configurações. Configurações compõe as abas Integrações (com WhatsApp), Planos,
      Consumo e Conta. Quando NetworkCore sinaliza HTTP 426, mostra a tela de atualização
      obrigatória (M1) com o link da loja e bloqueia toda outra rota. Aplica o tema e o idioma
      de AppPreferences. Reporta crashes ao Sentry com versão, build e sabor, sem tokens.
    responsibilities:
      - Sabores e configuração por ambiente (URLs, faixa STAGING)
      - Roteamento, guarda de sessão e de perfil, deep links internos de navegação
      - Tela de atualização obrigatória (M1)
      - Composição da tela de Configurações
      - Captura de erros e envio ao Sentry
    depends_on:
      - {component: Session, interaction: estado da sessão para a guarda de rotas, style: event}
      - {component: NetworkCore, interaction: sinal de HTTP 426, style: event}
      - {component: AppPreferences, interaction: tema e idioma atuais, style: event}
      - {component: DesignSystem, interaction: tema e componentes visuais, style: sync}
      - {component: Onboarding, interaction: saber se a conta tem perfil de treino e abrir o onboarding, style: sync}
      - {component: Login, interaction: tela de login, style: sync}
      - {component: Chat, interaction: tela inicial e menu lateral, style: sync}
      - {component: Events, interaction: tela de eventos, style: sync}
      - {component: TrainingPlan, interaction: tela do plano de treino, style: sync}
      - {component: Activities, interaction: telas de treino, style: sync}
      - {component: Integrations, interaction: aba Integrações, style: sync}
      - {component: WhatsApp, interaction: cartão do WhatsApp na aba Integrações, style: sync}
      - {component: Subscription, interaction: aba Planos e paywall, style: sync}
      - {component: Consumption, interaction: aba Consumo, style: sync}
      - {component: Account, interaction: aba Conta, style: sync}
    dependents: []
    external_dependencies:
      - {name: Sentry, kind: third-party-api, purpose: crashes e erros por sabor}
      - {name: App Store / Google Play, kind: third-party-api, purpose: link da tela de atualização}
    entities:
      - name: AppBuildInfo
        identifier: buildNumber
        attributes: [flavor, versionName, buildNumber, apiBaseUrls]

  - name: DesignSystem
    summary: Tokens e componentes visuais compartilhados.
    behaviour: >
      Traduz os tokens da web para o tema Flutter (claro e escuro), com as exceções do
      design de referência (login sempre claro, onboarding sempre escuro). Oferece os
      componentes de refined-mockups (IntegrationCard, StatusBanner, ConfirmDialog,
      AppearanceSelector, ChatComposer, estados de carregamento, vazio e erro com
      "Tentar de novo"). Todo componente interativo tem rótulo de acessibilidade e nunca
      indica estado só por cor. Não tem regra de negócio nem dado.
    responsibilities:
      - Tema claro e escuro e tipografia
      - Componentes visuais e estados globais (sem conexão, erro, carregando)
      - Rótulos de acessibilidade e textos vindos dos arquivos ARB
    depends_on: []
    dependents:
      - {component: AppShell, interaction: tema e componentes}
      - {component: Login, interaction: componentes}
      - {component: Onboarding, interaction: componentes}
      - {component: Chat, interaction: componentes}
      - {component: Events, interaction: componentes}
      - {component: TrainingPlan, interaction: componentes}
      - {component: Triage, interaction: componentes}
      - {component: Activities, interaction: componentes}
      - {component: Integrations, interaction: componentes}
      - {component: Subscription, interaction: componentes}
      - {component: Consumption, interaction: componentes}
      - {component: Account, interaction: componentes}
      - {component: WhatsApp, interaction: componentes}
    entities: []

  - name: AppPreferences
    summary: Preferências do aparelho (tema e idioma).
    behaviour: >
      Guarda a escolha de tema (Sistema, Claro, Escuro; padrão Sistema) e de idioma
      (PT-BR padrão, EN) no aparelho e publica a mudança na hora, sem reiniciar.
      O conteúdo do servidor segue em português com o app em inglês.
    responsibilities:
      - Persistir e publicar tema e idioma
    depends_on: []
    dependents:
      - {component: AppShell, interaction: aplicar tema e idioma}
      - {component: Account, interaction: seletores de tema e idioma na aba Conta}
    external_dependencies:
      - {name: armazenamento local do aparelho, kind: other, purpose: guardar as preferências}
    entities:
      - name: DevicePreferences
        identifier: deviceScope
        attributes: [themeMode, locale]

  - name: Session
    summary: Dona dos tokens, do perfil do JWT e da renovação da sessão.
    behaviour: >
      Guarda access e refresh token só no Keychain/Keystore (chaves runmind_access_token,
      runmind_refresh_token, runmind_username); nunca em URL, log ou Sentry. Lê o perfil
      (sub, username, email, exp) do próprio JWT. Renova a sessão com uma única chamada ao
      cara-cracha por vez: pedidos de renovação concorrentes esperam a mesma chamada (10 × 401
      geram 1 refresh). Se a renovação falha, limpa a sessão e publica "sessão encerrada".
      Sair limpa o armazenamento e publica o encerramento, que cancela as requisições em curso.
    responsibilities:
      - Tokens no armazenamento seguro
      - Perfil do usuário a partir do JWT
      - Renovação única (single-flight) e encerramento da sessão
    depends_on: []
    dependents:
      - {component: AppShell, interaction: guarda de rotas}
      - {component: NetworkCore, interaction: token atual, renovação e aviso de encerramento}
      - {component: Login, interaction: gravar a sessão nova}
      - {component: Account, interaction: encerrar a sessão depois da exclusão}
    external_dependencies:
      - {name: Keychain / Keystore, kind: other, purpose: tokens}
      - {name: cara-cracha, kind: third-party-api, purpose: POST /api/auth/refresh}
    entities:
      - name: SessionTokens
        identifier: username
        attributes: [accessToken, refreshToken, username, expiresAt]
      - name: UserProfile
        identifier: sub
        attributes: [sub, username, email, exp]

  - name: NetworkCore
    summary: Clientes HTTP por serviço com sessão, tempos limite e tradução de erros.
    behaviour: >
      Um cliente por serviço (runmid-api, chat-agent, backoffice; o refresh no cara-cracha é
      da Session). Injeta o JWT em toda chamada autenticada; num 401 comum pede a renovação à
      Session e repete a chamada uma vez; num 401 com REAUTH_REQUIRED devolve o erro tipado ao
      chamador. HTTPS sempre; tempo limite de 30 s, e 120 s no envio de mensagem do chat.
      Num HTTP 426 com X-RunMind-Version publica o sinal de atualização obrigatória. Traduz
      falhas em erros tipados (sem conexão, tempo esgotado, servidor, limite 429, reauth) que
      as telas mostram com mensagem e ação. Cancela tudo em curso quando a sessão encerra.
    responsibilities:
      - Clientes por serviço e injeção do token
      - Repetição após renovação e erro REAUTH_REQUIRED
      - Tempos limite e erros tipados
      - Sinal de HTTP 426
    depends_on:
      - {component: Session, interaction: token, renovação e aviso de encerramento, style: sync}
    dependents:
      - {component: AppShell, interaction: sinal de 426}
      - {component: Login, interaction: chamadas de auth}
      - {component: Onboarding, interaction: perfil de treino}
      - {component: Chat, interaction: chat-agent}
      - {component: Events, interaction: eventos}
      - {component: TrainingPlan, interaction: grupo e plano}
      - {component: Triage, interaction: envio do relato}
      - {component: Activities, interaction: atividades e token curto do Strava}
      - {component: Integrations, interaction: estado, conexão e desconexão}
      - {component: Subscription, interaction: validação, tier e código promocional}
      - {component: Consumption, interaction: saldo de RunPoints}
      - {component: Account, interaction: exclusão da conta}
      - {component: WhatsApp, interaction: token de início e aparelho}
    external_dependencies:
      - {name: runmid-api, kind: third-party-api, purpose: núcleo do produto}
      - {name: chat-agent, kind: third-party-api, purpose: chat, projetos e RunPoints}
      - {name: backoffice, kind: third-party-api, purpose: cliente previsto em FR1.3}
    entities: []

  - name: ProviderReturns
    summary: Recebe todo link de volta dos provedores e entrega a quem abriu o fluxo.
    behaviour: >
      Escuta o esquema runmind:// (retorno do Google emitido pelo backend) e os Universal
      Links/App Links em runmind.com.br e staging.runmind.com.br nos mesmos caminhos da web
      (/auth/strava/callback, /auth/garmin/callback). Quem abre um fluxo registra antes um
      fluxo pendente (provedor, propósito login ou conexão, state do Strava, verificador PKCE
      do Garmin). Um retorno só é entregue se casar com um fluxo pendente pelo state; retorno
      sem fluxo, com state diferente ou depois de 5 minutos é descartado. Os parâmetros do
      link nunca vão para log.
    responsibilities:
      - Ouvir esquema e links de domínio
      - Guardar e expirar fluxos pendentes
      - Casar retorno com fluxo e entregar ao dono
    depends_on: []
    dependents:
      - {component: Login, interaction: fluxos de login}
      - {component: Integrations, interaction: fluxos de conexão}
    external_dependencies:
      - {name: apple-app-site-association / assetlinks.json em runmind.com.br, kind: other, purpose: associação do domínio ao app (arquivos servidos pela web)}
    entities:
      - name: PendingProviderFlow
        identifier: state
        attributes: [state, provider, purpose, pkceVerifier, startedAt, expiresAt]

  - name: Login
    summary: Entrar com Google, Strava, Garmin e Apple (iOS), e reautenticar ações sensíveis.
    behaviour: >
      Mostra Google, Strava e Garmin nas duas plataformas e Apple só no iOS, sem e-mail e
      senha, sempre no navegador do sistema (nunca WebView). Google pede a URL ao runmid-api;
      Strava monta a URL com state; Garmin com PKCE; Apple envia o identityToken a
      /api/v1/auth/apple. Cada botão tem carregamento próprio; cancelamento, falha ou 5
      minutos sem retorno mostram a mensagem única (L6) e liberam o login. Sem bloqueio de
      lançamento. Reautenticação: quando um bloco recebe REAUTH_REQUIRED, pede um login novo
      ao Login e, com sucesso, refaz a ação; se o corredor cancela, a ação não acontece.
    responsibilities:
      - Fluxos de login por provedor
      - Estado de carregamento e erro por provedor
      - Reautenticação e retomada da ação
    depends_on:
      - {component: Session, interaction: gravar tokens, style: sync}
      - {component: ProviderReturns, interaction: registrar fluxo e esperar o retorno, style: async}
      - {component: NetworkCore, interaction: endpoints de auth, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: tela de login}
      - {component: Account, interaction: reautenticar antes de excluir}
      - {component: WhatsApp, interaction: reautenticar antes de desvincular}
    external_dependencies:
      - {name: Google, Strava e Garmin OAuth, kind: third-party-api, purpose: autorização no navegador}
      - {name: Sign in with Apple, kind: third-party-api, purpose: identityToken no iOS}
    entities:
      - name: LoginAttempt
        identifier: state
        attributes: [provider, status, startedAt, failureReason]

  - name: Onboarding
    summary: Perguntas do perfil, teste de 3 km e criação do plano.
    behaviour: >
      Conta sem perfil de treino entra nos passos O0–O12 do app atual, sempre no tema escuro.
      Monta o payload de POST /api/v1/training/profile igual ao da web para as mesmas
      respostas (teste golden). O passo Conectar apps mostra Strava e Garmin, com o provedor
      do login já conectado. Pular o teste de 3 km cria o plano sem o tempo. Se o envio falha
      ou passa de 30 s, mostra "Tentar de novo" e mantém as respostas. No fim leva ao chat
      com a Semana 1.
    responsibilities:
      - Rascunho e envio do perfil de treino
      - Regra de existência do perfil usada pela guarda de rotas
    depends_on:
      - {component: NetworkCore, interaction: GET e POST /api/v1/training/profile, style: sync}
      - {component: Integrations, interaction: passo Conectar apps, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: guarda de perfil e rota do onboarding}
    entities:
      - name: RunnerProfile
        identifier: userId
        attributes: [nivel, kmSemanais, maiorDistancia, pace5k, distanciaObjetivo, diasPreferidos, diaLongao, lesoes, outrasAtividades, preferenciaTreino, forca, teste3kmSegundos]
        references:
          - {entity: UserProfile, owned_by: Session, relationship: cada perfil de treino é de um usuário}
      - name: OnboardingDraft
        identifier: userId
        attributes: [passoAtual, respostas]

  - name: Chat
    summary: Conversas com o coach, projetos, anexos e alerta de integração.
    behaviour: >
      Lista conversas paginadas, abre, cria, renomeia, exclui e move conversas para projetos
      com ícone. O envio é bloqueante, sem streaming, com carregamento até a resposta e limite
      de 120 s; a mensagem do corredor fica na tela com "Tentar de novo" em falha. A resposta
      vira widgets nativos por tipo de bloco; tipo desconhecido cai num renderizador restrito,
      nunca em HTML cru. Imagens são validadas (tipo e tamanho) antes de ir por
      /message/attachments. Limite diário (429 ou RunPoints esgotados) mostra o aviso com
      "Fazer upgrade", que navega para os planos. Sem integração conectada, mostra o alerta
      uma vez; dispensado, não volta.
    responsibilities:
      - Conversas, mensagens e projetos
      - Renderização de blocos e anexos
      - Aviso de limite e alerta de integração
    depends_on:
      - {component: NetworkCore, interaction: chat-agent, style: sync}
      - {component: Integrations, interaction: saber se há integração conectada, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: tela inicial e menu}
    external_dependencies:
      - {name: chat-agent, kind: third-party-api, purpose: mensagens, conversas e projetos}
    entities:
      - name: Conversation
        identifier: conversationId
        attributes: [conversationId, title, projectId, updatedAt]
        references:
          - {entity: Project, owned_by: Chat, relationship: uma conversa pode estar em um projeto}
      - name: Message
        identifier: messageId
        attributes: [messageId, conversationId, role, blocks, attachments, sendStatus, createdAt]
      - name: Project
        identifier: projectId
        attributes: [projectId, name, icon]
      - name: IntegrationAlertDismissal
        identifier: userId
        attributes: [dismissedAt]

  - name: Events
    summary: Lista de provas e link de inscrição.
    behaviour: >
      Lista GET /api/v1/events em cards (capa, título, data, cidade/UF, descrição, distâncias,
      desconto). Skeleton ao carregar, vazio com "Nenhum evento no momento. Volte em breve!",
      erro com "Tentar novamente" e puxar para atualizar. "Inscreva-se" abre o navegador externo.
    responsibilities:
      - Lista de eventos e estados da tela
    depends_on:
      - {component: NetworkCore, interaction: GET /api/v1/events, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: rota de eventos}
    entities:
      - name: Event
        identifier: eventId
        attributes: [eventId, title, date, city, state, description, distances, discount, coverUrl, registrationUrl]

  - name: TrainingPlan
    summary: Meu grupo e o plano da semana.
    behaviour: >
      Mostra o grupo e o calendário/semana (G6) de GET /api/v1/corredor/grupo. Pular um dia
      futuro marca o dia como pulado; refazer o teste de 3 km o põe no plano. Dia readaptado
      mostra o planejado riscado, o ajustado e o motivo. Dia com treino pausado por triagem
      grave mostra a mensagem de revisão do responsável técnico. O relato de dor é aberto a
      partir de um dia e conduzido pela Triagem.
    responsibilities:
      - Grupo, semanas e dias do plano
      - Pular dia e refazer teste de 3 km
    depends_on:
      - {component: NetworkCore, interaction: grupo, pular dia e refazer teste, style: sync}
      - {component: Triage, interaction: abrir o relato de dor de um dia, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: rota do plano}
    entities:
      - name: TrainingGroup
        identifier: grupoId
        attributes: [grupoId, nome, semanas]
      - name: PlanDay
        identifier: dayKey
        attributes: [semana, diaIndex, planejado, ajustado, motivoAjuste, pulado, pausado]

  - name: Triage
    summary: Relato de dor ou lesão num dia de treino.
    behaviour: >
      Recebe texto livre, mostra sempre o aviso fixo "A Runmind não presta atendimento
      clínico; isso não substitui avaliação médica." e envia a POST /api/v1/corredor/triage.
      Em falha o texto fica na tela com "Tentar de novo". O texto do relato é dado sensível:
      não vai para log nem Sentry e não fica guardado no aparelho depois do envio.
    responsibilities:
      - Coleta e envio do relato
      - Aviso clínico e resultado da classificação
    depends_on:
      - {component: NetworkCore, interaction: POST /api/v1/corredor/triage, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: TrainingPlan, interaction: relato a partir de um dia}
    entities:
      - name: PainReport
        identifier: caseId
        attributes: [caseId, semana, diaIndex, texto, gravidade, status]
        references:
          - {entity: PlanDay, owned_by: TrainingPlan, relationship: cada relato é sobre um dia do plano}

  - name: Activities
    summary: Dashboard, Semana, Histórico e detalhe de atividade.
    behaviour: >
      A lista paginada vem de GET /api/v1/strava/activities. O detalhe (parciais, zonas de FC)
      vem da API v3 do Strava com o token curto de GET /api/v1/strava/access-token, pedido na
      hora e guardado só em memória; o app nunca tem o client_secret. Sem Strava conectado,
      toda aba mostra "Conecte seu Strava". Histórico com 500 itens rola sem travar.
    responsibilities:
      - Métricas semanais e gráficos
      - Histórico paginado e detalhe
    depends_on:
      - {component: NetworkCore, interaction: lista e token curto, style: sync}
      - {component: Integrations, interaction: Strava conectado ou não, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: rota de treino}
    external_dependencies:
      - {name: Strava API v3, kind: third-party-api, purpose: detalhe de atividade}
    entities:
      - name: Activity
        identifier: activityId
        attributes: [activityId, name, startDate, distance, movingTime, pace, averageHeartRate]
      - name: ActivityDetail
        identifier: activityId
        attributes: [activityId, splits, heartRateZones]
        references:
          - {entity: Activity, owned_by: Activities, relationship: cada detalhe é de uma atividade}

  - name: Integrations
    summary: Conectar, desconectar e ver o estado de Strava e Garmin.
    behaviour: >
      Cada cartão vai de Conectar a Conectando e termina em Conectado ou Falhou com "Tentar de
      novo" (falha ou 30 s). A conexão abre o navegador do sistema, registra o fluxo em
      ProviderReturns e troca o código no runmid-api (/strava/token, /garmin/token); o estado
      sempre é o do servidor (/strava/status, /garmin/status). Login e conexão do Strava usam
      o mesmo grant e callback. Saúde não faz parte da v1.
    responsibilities:
      - Estado e ciclo de conexão por provedor
      - Informar a outros blocos se há integração conectada
    depends_on:
      - {component: NetworkCore, interaction: token, status e desconexão, style: sync}
      - {component: ProviderReturns, interaction: registrar fluxo de conexão e esperar o retorno, style: async}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: aba Integrações}
      - {component: Onboarding, interaction: passo Conectar apps}
      - {component: Chat, interaction: alerta de integração}
      - {component: Activities, interaction: Strava conectado}
    external_dependencies:
      - {name: Strava e Garmin OAuth, kind: third-party-api, purpose: autorização}
    entities:
      - name: IntegrationConnection
        identifier: provider
        attributes: [provider, status, connectedAt, lastError]

  - name: Subscription
    summary: Planos da loja, compra nativa, restauração, tier e código promocional.
    behaviour: >
      Lista os produtos da loja com os product IDs de hoje e compra pela folha nativa.
      Cada compra ou restauração vai a /api/v1/subscriptions/verify; o tier vem só de
      /api/v1/subscriptions/user/me/tier e o app não guarda direito de acesso próprio.
      Validação que falha mostra "Tentar de novo" e não muda o tier. "Restaurar compras"
      em Configurações e nos planos. "Gerenciar assinatura" abre a tela da loja; sem Stripe
      no app. Código promocional inválido mostra o motivo e mantém o texto.
    responsibilities:
      - Compra e restauração com validação no servidor
      - Tier e paywall
      - Código promocional
    depends_on:
      - {component: NetworkCore, interaction: verify, tier e código promocional, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: aba Planos e paywall}
    external_dependencies:
      - {name: StoreKit / Play Billing, kind: third-party-api, purpose: compra nativa}
    entities:
      - name: StoreProduct
        identifier: productId
        attributes: [productId, title, price, period]
      - name: PurchaseVerification
        identifier: transactionId
        attributes: [transactionId, productId, platform, status]
      - name: UserTier
        identifier: userId
        attributes: [tier, status]
        references:
          - {entity: UserProfile, owned_by: Session, relationship: cada tier é de um usuário}
      - name: PromoCodeApplication
        identifier: code
        attributes: [code, status, reason, discount]

  - name: Consumption
    summary: Saldo de RunPoints e gráfico de 7 dias.
    behaviour: >
      Lê /api/v1/mana/status no chat-agent e mostra saldo, máximo, renovação e o gráfico de
      7 dias. A palavra "mana" nunca aparece na interface.
    responsibilities:
      - Saldo e histórico de RunPoints
    depends_on:
      - {component: NetworkCore, interaction: GET /api/v1/mana/status, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: aba Consumo}
    entities:
      - name: RunPointsBalance
        identifier: userId
        attributes: [current, max, resetAt, last7Days]

  - name: Account
    summary: Aba Conta, links legais, versão e exclusão da conta.
    behaviour: >
      Mostra versão e build no rodapé, os seletores de tema e idioma, e abre Privacidade,
      Termos e Exclusão de dados de runmind.com.br no navegador do app. Excluir conta pede
      confirmação nomeando o que será apagado, chama DELETE /api/v1/users/me, reautentica
      pelo Login se o servidor pedir, encerra a sessão e termina em "Conta excluída" (L3).
      Sair pede confirmação e encerra a sessão.
    responsibilities:
      - Exclusão da conta e sair
      - Links legais e informação de versão
    depends_on:
      - {component: Login, interaction: reautenticar antes de excluir, style: async}
      - {component: Session, interaction: encerrar a sessão, style: sync}
      - {component: NetworkCore, interaction: DELETE /api/v1/users/me, style: sync}
      - {component: AppPreferences, interaction: seletores de tema e idioma, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: aba Conta}
    entities:
      - name: AccountDeletionRequest
        identifier: userId
        attributes: [requestedAt, status]

  - name: WhatsApp
    summary: Abrir a conversa no WhatsApp e gerenciar o aparelho vinculado.
    behaviour: >
      O CTA pede o token de início (/api/v1/whatsapp/init-token) e abre wa.me com ele; falha
      mostra "Tentar de novo". Mostra o aparelho vinculado (um por conta) e desvincula com
      confirmação, reautenticando pelo Login quando o servidor pede.
    responsibilities:
      - CTA do WhatsApp
      - Aparelho vinculado e desvínculo
    depends_on:
      - {component: Login, interaction: reautenticar antes de desvincular, style: async}
      - {component: NetworkCore, interaction: init-token e device, style: sync}
      - {component: DesignSystem, interaction: componentes, style: sync}
    dependents:
      - {component: AppShell, interaction: cartão na aba Integrações}
    external_dependencies:
      - {name: WhatsApp (wa.me), kind: third-party-api, purpose: abrir a conversa}
    entities:
      - name: LinkedDevice
        identifier: deviceId
        attributes: [deviceId, phoneMasked, linkedAt]
```

## Component Diagram

```mermaid
flowchart TD
  AppShell --> Session
  AppShell --> NetworkCore
  AppShell --> AppPreferences
  AppShell --> Onboarding
  AppShell --> Login
  AppShell --> Chat
  AppShell --> Events
  AppShell --> TrainingPlan
  AppShell --> Activities
  AppShell --> Integrations
  AppShell --> WhatsApp
  AppShell --> Subscription
  AppShell --> Consumption
  AppShell --> Account
  NetworkCore -->|"token e renovação"| Session
  Login -->|"grava sessão"| Session
  Login -->|"espera retorno"| ProviderReturns
  Integrations -->|"espera retorno"| ProviderReturns
  Onboarding -->|"Conectar apps"| Integrations
  Chat -->|"alerta"| Integrations
  Activities -->|"Strava conectado"| Integrations
  TrainingPlan -->|"relato de dor"| Triage
  Account -->|"reauth"| Login
  Account --> Session
  Account --> AppPreferences
  WhatsApp -->|"reauth"| Login
```

<!-- Text fallback: AppShell compõe e roteia todos os blocos de tela e usa Session, NetworkCore e AppPreferences. NetworkCore usa Session para token e renovação. Login grava a sessão e espera retornos de ProviderReturns, assim como Integrations. Onboarding, Chat e Activities consultam Integrations. TrainingPlan abre a Triagem. Account e WhatsApp usam o Login para reautenticar; Account também usa Session e AppPreferences. Arestas omitidas no desenho, mas presentes no catálogo: todo bloco de tela usa DesignSystem e NetworkCore. -->

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| AppShell | Sabores, rotas, guarda, M1, Sentry | Session, NetworkCore, AppPreferences, DesignSystem, todos os blocos de tela | — | AppBuildInfo |
| DesignSystem | Tema e componentes visuais | — | AppShell e todos os blocos de tela | — |
| AppPreferences | Tema e idioma | — | AppShell, Account | DevicePreferences |
| Session | Tokens, perfil do JWT, renovação única | — | AppShell, NetworkCore, Login, Account | SessionTokens, UserProfile |
| NetworkCore | Clientes HTTP, erros tipados, 426 | Session | AppShell e todos os blocos que chamam servidor | — |
| ProviderReturns | Retornos OAuth e fluxos pendentes | — | Login, Integrations | PendingProviderFlow |
| Login | Login por provedor e reautenticação | Session, ProviderReturns, NetworkCore, DesignSystem | AppShell, Account, WhatsApp | LoginAttempt |
| Onboarding | Perfil de treino e plano inicial | NetworkCore, Integrations, DesignSystem | AppShell | RunnerProfile, OnboardingDraft |
| Chat | Conversas, projetos, blocos, anexos | NetworkCore, Integrations, DesignSystem | AppShell | Conversation, Message, Project, IntegrationAlertDismissal |
| Events | Provas | NetworkCore, DesignSystem | AppShell | Event |
| TrainingPlan | Grupo e semana | NetworkCore, Triage, DesignSystem | AppShell | TrainingGroup, PlanDay |
| Triage | Relato de dor | NetworkCore, DesignSystem | TrainingPlan | PainReport |
| Activities | Treino e histórico | NetworkCore, Integrations, DesignSystem | AppShell | Activity, ActivityDetail |
| Integrations | Strava e Garmin | NetworkCore, ProviderReturns, DesignSystem | AppShell, Onboarding, Chat, Activities | IntegrationConnection |
| Subscription | Loja, tier, código promocional | NetworkCore, DesignSystem | AppShell | StoreProduct, PurchaseVerification, UserTier, PromoCodeApplication |
| Consumption | RunPoints | NetworkCore, DesignSystem | AppShell | RunPointsBalance |
| Account | Conta, legais, exclusão | Login, Session, NetworkCore, AppPreferences, DesignSystem | AppShell | AccountDeletionRequest |
| WhatsApp | CTA e aparelho | Login, NetworkCore, DesignSystem | AppShell | LinkedDevice |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| AppBuildInfo | AppShell | buildNumber | flavor, versionName, buildNumber, apiBaseUrls | — |
| DevicePreferences | AppPreferences | deviceScope | themeMode, locale | — |
| SessionTokens | Session | username | accessToken, refreshToken, username, expiresAt | — |
| UserProfile | Session | sub | sub, username, email, exp | — |
| PendingProviderFlow | ProviderReturns | state | state, provider, purpose, pkceVerifier, startedAt, expiresAt | — |
| LoginAttempt | Login | state | provider, status, startedAt, failureReason | — |
| RunnerProfile | Onboarding | userId | respostas do perfil, teste3kmSegundos | UserProfile (Session) |
| OnboardingDraft | Onboarding | userId | passoAtual, respostas | — |
| Conversation | Chat | conversationId | title, projectId, updatedAt | Project (Chat) |
| Message | Chat | messageId | conversationId, role, blocks, attachments, sendStatus | — |
| Project | Chat | projectId | name, icon | — |
| IntegrationAlertDismissal | Chat | userId | dismissedAt | — |
| Event | Events | eventId | título, data, local, distâncias, desconto, links | — |
| TrainingGroup | TrainingPlan | grupoId | nome, semanas | — |
| PlanDay | TrainingPlan | dayKey | planejado, ajustado, motivo, pulado, pausado | — |
| PainReport | Triage | caseId | dia, texto, gravidade, status | PlanDay (TrainingPlan) |
| Activity | Activities | activityId | nome, data, distância, tempo, pace, FC média | — |
| ActivityDetail | Activities | activityId | splits, heartRateZones | Activity (Activities) |
| IntegrationConnection | Integrations | provider | status, connectedAt, lastError | — |
| StoreProduct | Subscription | productId | título, preço, período | — |
| PurchaseVerification | Subscription | transactionId | productId, platform, status | — |
| UserTier | Subscription | userId | tier, status | UserProfile (Session) |
| PromoCodeApplication | Subscription | code | status, reason, discount | — |
| RunPointsBalance | Consumption | userId | current, max, resetAt, last7Days | — |
| AccountDeletionRequest | Account | userId | requestedAt, status | — |
| LinkedDevice | WhatsApp | deviceId | phoneMasked, linkedAt | — |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| AppShell | Sentry | third-party-api | crashes por sabor |
| AppShell | App Store / Google Play | third-party-api | link de atualização |
| AppPreferences | armazenamento local | other | tema e idioma |
| Session | Keychain / Keystore | other | tokens |
| Session | cara-cracha | third-party-api | refresh |
| NetworkCore | runmid-api, chat-agent, backoffice | third-party-api | serviços do produto |
| ProviderReturns | AASA / assetlinks em runmind.com.br | other | associação de domínio (servida pela web) |
| Login | Google, Strava, Garmin OAuth; Sign in with Apple | third-party-api | autorização |
| Chat | chat-agent | third-party-api | chat e projetos |
| Activities | Strava API v3 | third-party-api | detalhe de atividade |
| Integrations | Strava e Garmin OAuth | third-party-api | conexão |
| Subscription | StoreKit / Play Billing | third-party-api | compra nativa |
| WhatsApp | wa.me | third-party-api | abrir conversa |

## Rationale

| Component | Why it is a separate building block |
|---|---|
| AppShell | Composição e regras globais (rotas, 426, sabores); muda quando a navegação muda, não quando uma capacidade muda (ADR-001) |
| DesignSystem | Visual compartilhado sem regra de negócio; muda com o design, não com as capacidades (ADR-001) |
| AppPreferences | Preferência do aparelho usada pelo AppShell e pela aba Conta; separada para não criar ciclo AppShell ↔ Account (ADR-010) |
| Session | Dona única dos tokens e da renovação; dado de segurança isolado (ADR-009) |
| NetworkCore | Contrato de rede comum a todos os blocos; depende da Session e não o contrário (ADR-009) |
| ProviderReturns | Um único ouvinte para retornos que servem a login e a conexão (ADR-002, ADR-003) |
| Login | Fluxos de login e reautenticação mudam juntos; separado da Session para a Session não depender de provedores (ADR-009) |
| Onboarding | Ciclo de vida próprio (só para conta sem perfil) e payload com teste golden |
| Chat | Maior capacidade, servidor próprio (chat-agent) e ritmo de mudança próprio |
| Events | Capacidade isolada, só leitura |
| TrainingPlan | Dados do grupo e da semana com regras próprias (pular, refazer, readaptado) |
| Triage | Dado sensível e regra clínica isolados (ADR-006) |
| Activities | Fonte mista (runmid-api e Strava) e telas próprias (ADR-004) |
| Integrations | Estado de conexão consultado por vários blocos |
| Subscription | Loja nativa e validação no servidor (ADR-005) |
| Consumption | Outro servidor (chat-agent) e outro ritmo de mudança (ADR-005) |
| Account | Exclusão e dados legais, com reautenticação |
| WhatsApp | Integração própria, com reautenticação |

**Alternatives Rejected:** camadas horizontais e poucos blocos grandes (ADR-001); cada fluxo escutando os próprios links e Login dono dos retornos (ADR-002); caminhos de retorno só do app (ADR-003); só `runmid-api` ou só Strava para atividades (ADR-004); Assinatura e Consumo juntos, ou tier na Sessão (ADR-005); Triagem dentro do Plano (ADR-006); as outras três opções para Saúde (ADR-007); aviso de migração (ADR-008).

## Open items

- Confirmar no `runmid-api` que `/strava/activities` traz os campos da lista e do dashboard; o que faltar vem do Strava com o token curto (ADR-004).
- Confirmar que o login do Garmin aceita PKCE com o `redirect_uri` da web vindo do app (FR2.3); não muda o backend se aceitar.
- Os arquivos `apple-app-site-association` e `assetlinks.json` são uma mudança na web (`runmid-app`), não no backend (FR8.5).
- Sem usuários do Capacitor, o critério de rollout que compara com o app Capacitor (NFR7, AC12.1.3) e o desligamento do RevenueCat (FR12.4, AC12.1.4) precisam ser revistos em NFR Requirements.
