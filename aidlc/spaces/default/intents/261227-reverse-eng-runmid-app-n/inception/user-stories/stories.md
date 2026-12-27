# Histórias de usuário — app RunMind em Flutter

Fontes: `inception/requirements-analysis/requirements.md` (FR1–FR12, NFR1–NFR10), `personas.md` (P1 Corredor, P2 Mantenedor), respostas Q1–Q9 de `user-stories-questions.md`, e o app atual mapeado em `aidlc/spaces/default/codekb/runmid-app/business-overview.md` e `component-inventory.md`. Práticas de teste e entrega: `inception/practices-discovery/team-practices.md`.

## Como ler

- Uma história por capacidade (Q3, Q4), agrupadas pelos épicos FR1–FR12.
- **Prioridade por critério de aceite** (Q9): cada critério leva `[Must]` ou `[Should]` (Q5). A prioridade da história é a do seu critério mais alto; a linha do MVP sai no Delivery Planning.
- Critérios em Given/When/Then, com o texto em PT-BR. [assumption]
- **Regras que valem para todas as histórias do corredor** (aplicadas em cada critério de erro):
  - Sem rede: a tela mostra "Sem conexão" com "Tentar de novo"; nada é guardado no aparelho para leitura offline (Q7).
  - Tempo limite: 30 s nas chamadas comuns e 120 s no envio de mensagem do chat; ao estourar, a tela mostra o erro com "Tentar de novo" (Q8).
  - Com o app em inglês, a interface fica em inglês e o conteúdo vindo do servidor (respostas do coach, plano, eventos, mensagens de erro do servidor) segue em português (Q6).

## Épico 1 — Fundação do app (FR1)

### US1.1 — Base técnica do app (P2 Mantenedor)

Como mantenedor do app, quero uma base com dois sabores, número de build controlado, clientes HTTP com sessão segura e envio de falhas ao Sentry, para poder publicar no mesmo cadastro sem perder sessões nem ficar cego a erros.

- **Prioridade:** Must
- **Requisitos:** FR1.1, FR1.2, FR1.3, FR1.4, FR1.6, FR1.8; NFR1, NFR2, NFR4, NFR5, NFR8, NFR9
- **AC1.1.1** `[Must]` Given o build do sabor `staging`, When o app abre, Then usa as URLs de staging e mostra a faixa "STAGING" em todas as telas; Given o sabor `prod`, Then usa `com.br.runmind.app` e não mostra a faixa.
- **AC1.1.2** `[Must]` Given o número de build é menor ou igual ao do último build Capacitor em produção, When roda `make version-gate`, Then o build falha com a mensagem do número esperado.
- **AC1.1.3** `[Must]` Given 10 requisições recebem 401 ao mesmo tempo, When o refresh roda, Then sai exatamente 1 chamada de refresh e as 10 são repetidas com o token novo; Given o refresh falha, Then a sessão é limpa e o app vai para o login.
- **AC1.1.4** `[Must]` Given o corredor entrou, When se inspeciona o armazenamento do app, Then os tokens só existem no Keychain/Keystore (`runmind_access_token`, `runmind_refresh_token`, `runmind_username`) e nunca aparecem em URL, log ou evento do Sentry.
- **AC1.1.5** `[Must]` Given um crash ou exceção não tratada, When acontece em qualquer sabor, Then o evento chega ao Sentry com versão, build e sabor.
- **AC1.1.6** `[Must]` Given o aparelho tem iOS abaixo de 15 ou Android abaixo de 9, When o corredor procura o app na loja, Then a loja não oferece a instalação.
- **AC1.1.7** `[Should]` Given um Android intermediário, When o app abre a frio, Then a primeira tela aparece em até 3 s. [assumption]
- **AC1.1.8** `[Must]` Given o script local de testes, When a cobertura de linhas fica abaixo de 60% ou `flutter analyze` acusa erro, Then a tag de versão não é criada.
- **Dependências:** nenhuma; é pré-condição de todas as outras.
- **INVEST:** grande para uma história; o walking skeleton de cada capacidade usa só a parte que precisa (clientes HTTP e sessão primeiro). Testável por testes unitários (refresh), checagem de build e busca no binário.

### US1.2 — Atualização obrigatória e aparência (P1 Corredor)

Como corredor, quero ser levado a atualizar quando minha versão não é mais aceita e ver o app no tema do meu sistema, para não usar uma versão quebrada e ter a mesma aparência da web.

- **Prioridade:** Must
- **Requisitos:** FR1.5, FR1.6, FR1.7; NFR6, NFR10
- **AC1.2.1** `[Must]` Given o servidor responde HTTP 426 com `X-RunMind-Version`, When qualquer tela faz uma chamada, Then aparece a tela de atualização obrigatória com o botão para a loja e nenhuma outra tela fica acessível.
- **AC1.2.2** `[Must]` Given o sistema está em tema escuro, When o app abre, Then usa o tema escuro com os mesmos tokens de cor, espaçamento e fonte da web; Given o sistema muda para claro, Then o app acompanha.
- **AC1.2.3** `[Should]` Given o app está em inglês, When o corredor navega por qualquer tela, Then nenhum texto de interface aparece em português (todo texto vem dos arquivos ARB PT-BR/EN).
- **AC1.2.4** `[Must]` Given o leitor de tela ligado e a fonte do sistema em 200%, When o corredor percorre uma tela, Then todo botão tem rótulo, nenhuma ação fica cortada e nenhum estado é indicado só por cor.
- **Dependências:** US1.1.

## Épico 2 — Login e sessão (FR2)

### US2.1 — Entrar e continuar entrado (P1 Corredor)

Como corredor, quero entrar com a conta esportiva que já uso e continuar entrado entre aberturas, para começar a treinar sem criar senha.

- **Prioridade:** Must
- **Requisitos:** FR2.1–FR2.10
- **AC2.1.1** `[Must]` Given o corredor está no iOS, When abre o login, Then vê Google, Strava, Garmin e Apple com a mesma hierarquia visual; Given está no Android, Then vê Google, Strava e Garmin; em nenhum caso há e-mail/senha.
- **AC2.1.2** `[Must]` Given o corredor escolhe Google, Strava ou Garmin, When autoriza no navegador do sistema, Then o retorno chega ao app (Google pelo esquema do backend; Strava e Garmin por Universal Link/App Link em `runmind.com.br`) e ele entra. Strava usa `state`; Garmin usa PKCE.
- **AC2.1.3** `[Must]` Given o corredor está no iOS e escolhe Apple, When autoriza, Then o app envia o `identityToken` a `/api/v1/auth/apple` e ele entra.
- **AC2.1.4** `[Must]` Given o corredor cancela no provedor, o provedor falha, ou o retorno não chega em 5 minutos, When o app percebe, Then o carregamento daquele botão termina, aparece a mensagem única de erro (L6) e o login volta a aceitar toque.
- **AC2.1.5** `[Must]` Given o corredor entrou, When fecha e reabre o app, Then continua entrado e o perfil (`sub`, `username`, `email`, `exp`) vem do JWT; Given toca em Sair, Then o armazenamento seguro é limpo, as requisições em andamento são canceladas e ele vai ao login.
- **AC2.1.6** `[Must]` Given o corredor vem do app Capacitor e não há sessão salva, When abre o app pela primeira vez, Then vê uma vez o aviso "RunMind foi reescrito — entre novamente" (W14) antes do login, e não o vê de novo.
- **AC2.1.7** `[Must]` Given o app está na loja antes do lançamento da web, When o corredor abre o login, Then consegue entrar (sem o bloqueio de lançamento da web).
- **AC2.1.8** `[Must]` Given o servidor recusa uma ação sensível com `REAUTH_REQUIRED`, When o corredor faz o login de novo, Then a ação é retomada sem ele refazer o caminho; Given ele cancela o login, Then a ação não acontece e ele volta à tela de onde saiu.
- **Dependências:** US1.1; FR8.5 (arquivos de associação no domínio) para Strava e Garmin.

## Épico 3 — Onboarding (FR3)

### US3.1 — Montar meu perfil e receber o plano (P1 Corredor, situação "novo")

Como corredor novo, quero responder as perguntas do meu perfil, conectar meus apps e fazer o teste de 3 km, para receber um plano adequado ao meu nível.

- **Prioridade:** Must
- **Requisitos:** FR3.1–FR3.5
- **AC3.1.1** `[Must]` Given a conta não tem perfil de treino, When o corredor entra, Then vai ao onboarding com os passos O0–O12 do app atual (boas-vindas, perfil, conectar apps, teste de 3 km, criação do plano, Semana 1).
- **AC3.1.2** `[Must]` Given o corredor termina as perguntas, When o perfil é enviado a `POST /api/v1/training/profile`, Then o payload é igual ao da web para as mesmas respostas (teste golden).
- **AC3.1.3** `[Must]` Given o corredor entrou com Strava ou Garmin, When chega a "Conectar apps", Then esse provedor já aparece como conectado ao lado de Saúde e do outro provedor.
- **AC3.1.4** `[Must]` Given o corredor pula o teste de 3 km, When o plano é criado, Then é criado sem o tempo (O10b).
- **AC3.1.5** `[Must]` Given o envio do perfil falha ou passa de 30 s, When o app mostra o erro, Then oferece "Tentar de novo" e mantém todas as respostas (O10c).
- **AC3.1.6** `[Must]` Given o plano foi criado, When o onboarding termina, Then o corredor chega ao chat com o plano da Semana 1 (C2).
- **Dependências:** US2.1; US8.1 para o passo de conexão.

## Épico 4 — Chat com o coach (FR4)

### US4.1 — Conversar com o coach (P1 Corredor)

Como corredor, quero conversar com o coach, organizar minhas conversas e mandar imagens, para tirar dúvidas de treino a qualquer hora.

- **Prioridade:** Must
- **Requisitos:** FR4.1–FR4.8
- **AC4.1.1** `[Must]` Given o corredor entrou e tem perfil, When o app abre, Then a tela inicial é o chat, e o menu lateral leva a Chat, Plano de treino, Treino, Eventos e Configurações.
- **AC4.1.2** `[Must]` Given o corredor tem conversas, When abre o menu, Then vê a lista paginada, abre uma conversa ou começa uma nova.
- **AC4.1.3** `[Must]` Given o corredor envia uma mensagem, When espera, Then vê o estado de carregamento até a resposta completa (sem streaming); Given a resposta passa de 120 s ou falha, Then a mensagem dele fica na tela com "Tentar de novo".
- **AC4.1.4** `[Must]` Given a resposta tem blocos (parágrafo, lista, tabela, vídeo e os demais tipos do backend), When aparece, Then cada bloco vira widget nativo; Given chega um tipo desconhecido, Then cai no renderizador restrito de fallback e nunca em HTML cru.
- **AC4.1.5** `[Must]` Given o limite diário acabou (HTTP 429 ou mana esgotada), When o corredor envia, Then aparece o aviso de limite com "Fazer upgrade", que abre os planos.
- **AC4.1.6** `[Should]` Given o corredor cria um projeto com ícone, When move conversas para ele, Then as conversas aparecem agrupadas no projeto, como na web.
- **AC4.1.7** `[Should]` Given o corredor anexa uma imagem válida, When envia, Then ela vai por `/message/attachments` e aparece na conversa; Given a imagem tem tipo ou tamanho inválido, Then o app diz o motivo e não envia.
- **AC4.1.8** `[Should]` Given nenhuma integração está conectada, When o corredor abre o chat, Then aparece o alerta de integração; Given ele dispensa, Then o alerta não volta.
- **Dependências:** US2.1; US9.1 para o "Fazer upgrade"; endpoint `/message/attachments` a confirmar no design (requisitos, Open questions).

## Épico 5 — Eventos (FR5)

### US5.1 — Ver provas e me inscrever (P1 Corredor)

Como corredor, quero ver as próximas provas com desconto e abrir a inscrição, para escolher minha próxima corrida.

- **Prioridade:** Should
- **Requisitos:** FR5.1–FR5.3
- **AC5.1.1** `[Should]` Given há eventos em `GET /api/v1/events`, When o corredor abre Eventos, Then vê cards com capa, título, data, cidade/UF, descrição, distâncias e desconto quando houver.
- **AC5.1.2** `[Should]` Given a lista está carregando, Then aparece o skeleton; Given está vazia, Then "Nenhum evento no momento. Volte em breve!"; Given falha, Then "Tentar novamente"; Given o corredor puxa a lista, Then ela atualiza.
- **AC5.1.3** `[Should]` Given o corredor toca em "Inscreva-se", When o link abre, Then abre no navegador externo.
- **Dependências:** US2.1.

## Épico 6 — Plano de treino e Meu Grupo (FR6)

### US6.1 — Seguir meu plano da semana (P1 Corredor)

Como corredor, quero ver meu grupo e o plano da semana, ajustar dias e relatar dor, para treinar com segurança.

- **Prioridade:** Must
- **Requisitos:** FR6.1–FR6.5
- **AC6.1.1** `[Must]` Given o corredor tem grupo, When abre Plano de treino, Then vê o grupo e o calendário/semana do plano (G6).
- **AC6.1.2** `[Must]` Given um dia de treino futuro, When o corredor pula o dia, Then o dia fica marcado como pulado; Given ele pede para refazer o teste de 3 km, Then o teste entra no plano.
- **AC6.1.3** `[Must]` Given um dia foi readaptado, When o corredor o abre, Then vê o planejado riscado, o ajustado e o motivo.
- **AC6.1.4** `[Must]` Given o corredor relata dor/lesão num dia, When escreve o texto livre, Then vê o aviso fixo "A Runmind não presta atendimento clínico; isso não substitui avaliação médica." e o relato vai a `POST /api/v1/corredor/triage`; Given o envio falha, Then o texto fica na tela com "Tentar de novo".
- **AC6.1.5** `[Must]` Given o relato foi classificado como grave, When o corredor volta ao dia, Then o treino está pausado com a mensagem de que o responsável técnico vai revisar.
- **Dependências:** US3.1 (o grupo vem da classificação do perfil).

## Épico 7 — Treino (FR7)

### US7.1 — Ver minhas atividades e evolução (P1 Corredor)

Como corredor, quero ver minhas corridas, a semana e o histórico com métricas, para acompanhar minha evolução.

- **Prioridade:** Should
- **Requisitos:** FR7.1–FR7.3
- **AC7.1.1** `[Should]` Given o Strava está conectado, When o corredor abre Treino, Then vê as abas Dashboard, Semana e Histórico com atividades e métricas semanais em gráficos, com dados vindos do `runmid-api` (não da API do Strava direto).
- **AC7.1.2** `[Should]` Given o histórico tem 500 atividades, When o corredor rola, Then a lista carrega por páginas sem travar; Given toca numa atividade, Then vê o detalhe com as mesmas métricas da web.
- **AC7.1.3** `[Should]` Given o Strava não está conectado, When o corredor abre qualquer aba, Then vê o CTA "Conecte seu Strava".
- **Dependências:** US8.1 (Strava); endpoints de atividades no `runmid-api` a confirmar no design (requisitos, Assumptions).

## Épico 8 — Integrações (FR8)

### US8.1 — Conectar Strava, Saúde e Garmin (P1 Corredor)

Como corredor, quero conectar e desconectar Strava, Saúde e Garmin, para o coach ver meus treinos sem eu digitar nada.

- **Prioridade:** Must
- **Requisitos:** FR8.1–FR8.5; NFR3
- **AC8.1.1** `[Must]` Given o corredor toca em conectar Strava, When autoriza no navegador do sistema (nunca WebView), Then o código é trocado no servidor, o cartão termina em "Conectado" e o estado bate com o `runmid-api`; Given desconecta, Then o cartão volta a "Conectar".
- **AC8.1.2** `[Must]` Given o corredor conecta Saúde, When dá a permissão, Then o app lê só Steps, Distance, HeartRate, ExerciseSession, TotalCaloriesBurned e Speed, sincroniza só com o app aberto, e não pede leitura em segundo plano.
- **AC8.1.3** `[Must]` Given o corredor nega a permissão de Saúde, When volta ao cartão, Then vê a explicação e um atalho para os ajustes do sistema.
- **AC8.1.4** `[Should]` Given o corredor está no iOS ou no Android, When conecta ou desconecta o Garmin, Then o cartão passa por "Conectando" e termina em "Conectado" ou "Falhou".
- **AC8.1.5** `[Must]` Given qualquer conexão falha ou passa de 30 s, When o cartão termina, Then mostra "Falhou" com "Tentar de novo".
- **AC8.1.6** `[Must]` Given `apple-app-site-association` e `assetlinks.json` em `runmind.com.br` e `staging.runmind.com.br`, When o provedor redireciona, Then o retorno de Strava e Garmin (login e conexão) abre o app e não o navegador.
- **Dependências:** US2.1; endpoint de auth mobile do Garmin a confirmar no design.

## Épico 9 — Assinatura, RunPoints e código promocional (FR9)

### US9.1 — Assinar e manter meu plano (P1 Corredor)

Como corredor, quero assinar pela loja, restaurar minha assinatura e acompanhar meu consumo, para usar o coach sem limite e não perder o que já paguei.

- **Prioridade:** Must
- **Requisitos:** FR9.1–FR9.7
- **AC9.1.1** `[Must]` Given o corredor abre os planos, When escolhe um, Then a compra usa a folha nativa (StoreKit/Play Billing) com os mesmos product IDs de hoje e é validada em `/api/v1/subscriptions/verify`.
- **AC9.1.2** `[Must]` Given a compra foi validada, When o app consulta `/api/v1/subscriptions/user/me/tier`, Then o tier pago aparece; o app não guarda direito de acesso próprio.
- **AC9.1.3** `[Must]` Given um assinante do app Capacitor instala o Flutter, When entra pela primeira vez, Then o app restaura sozinho, o tier é pago e o paywall não aparece; Given ele toca em "Restaurar compras" (Configurações ou planos), Then a restauração roda de novo.
- **AC9.1.4** `[Must]` Given a validação falha, When a compra volta da loja, Then o corredor vê o erro com "Tentar de novo" e o tier não muda.
- **AC9.1.5** `[Must]` Given o corredor toca em "Gerenciar assinatura", Then abre a tela de assinaturas da loja; não há checkout nem portal do Stripe no app.
- **AC9.1.6** `[Should]` Given o corredor digita um código promocional, When aplica, Then o desconto aparece; Given o código é inválido, Then o motivo aparece e o texto digitado fica no campo.
- **AC9.1.7** `[Should]` Given o corredor abre Consumo, Then vê o saldo de RunPoints e o gráfico de 7 dias, e a palavra "mana" não aparece.
- **Dependências:** US2.1; validação de compras no `runmid-api` (exceção de backend C-T1).

## Épico 10 — Configurações e conta (FR10)

### US10.1 — Ajustar o app e minha conta (P1 Corredor)

Como corredor, quero ajustar idioma, ver a versão, ler os termos e excluir minha conta, para ter controle sobre o app e meus dados.

- **Prioridade:** Must
- **Requisitos:** FR10.1–FR10.4
- **AC10.1.1** `[Must]` Given o corredor abre Configurações, Then vê as abas Integrações (com WhatsApp), Planos, Consumo e Conta.
- **AC10.1.2** `[Should]` Given o corredor troca o idioma para EN, When confirma, Then a interface muda na hora, sem reiniciar; o conteúdo do servidor segue em português (Q6).
- **AC10.1.3** `[Must]` Given o corredor rola até o rodapé, Then vê a versão e o número de build.
- **AC10.1.4** `[Must]` Given o corredor toca em Privacidade, Termos ou Exclusão de dados, Then a página de `runmind.com.br` abre no navegador do app.
- **AC10.1.5** `[Must]` Given o corredor pede para excluir a conta, When confirma na tela que nomeia o que será apagado, Then a exclusão roda (com login novo se o servidor pedir, AC2.1.8) e ele termina em "Conta excluída" (L3); Given cancela, Then nada é apagado.
- **Dependências:** US2.1.

## Épico 11 — WhatsApp (FR11)

### US11.1 — Falar com o coach pelo WhatsApp (P1 Corredor)

Como corredor, quero abrir a conversa do RunMind no WhatsApp e gerenciar o aparelho vinculado, para falar com o coach onde já converso.

- **Prioridade:** Should
- **Requisitos:** FR11.1, FR11.2
- **AC11.1.1** `[Should]` Given o corredor toca no CTA do WhatsApp, When o token de inicialização chega, Then abre o `wa.me` do RunMind; Given o token falha, Then o erro aparece com "Tentar de novo".
- **AC11.1.2** `[Should]` Given há um aparelho vinculado, When o corredor abre Integrações, Then vê o aparelho (um por conta); Given pede para desvincular e confirma, Then o aparelho é desvinculado, com login novo se o servidor pedir (AC2.1.8).
- **Dependências:** US2.1, US10.1.

## Épico 12 — Lançamento nas lojas (FR12)

### US12.1 — Publicar e promover o app (P2 Mantenedor)

Como mantenedor do app, quero enviar um binário aceito pelas duas lojas e promover o rollout por degraus com critério claro, para trocar o app Capacitor sem piorar a experiência de quem já usa.

- **Prioridade:** Must
- **Requisitos:** FR12.1–FR12.4; NFR7, NFR8
- **AC12.1.1** `[Must]` Given o binário de produção, When é enviado, Then leva `PrivacyInfo.xcprivacy` cobrindo todos os SDKs, Data Safety preenchido, declarações de Saúde nas duas lojas e notas de revisão (sem ATT; Sign in with Apple no iOS; saúde só com consentimento); Given uma busca no APK/IPA, Then não aparece `client_secret`.
- **AC12.1.2** `[Must]` Given a política de privacidade na web, When a revisão da loja a abre, Then ela lista os tipos de dados de Saúde lidos.
- **AC12.1.3** `[Must]` Given um degrau do rollout (7 dias Internal, 7 dias 20%), When termina, Then o mantenedor compara sessões sem crash, sucesso de login e reconexão do Strava com o app Capacitor no mesmo período (consoles das lojas e Sentry) e só avança se nenhum piorar; Given algum piora, Then o rollout pausa e a correção vai para frente com nova versão (HTTP 426 se preciso).
- **AC12.1.4** `[Must]` Given o rollout chegou a 100%, When o mantenedor confere que todo assinante está refletido no `runmid-api`, Then o RevenueCat é desligado; antes disso, não.
- **Dependências:** todas as histórias Must; FR12.2 é mudança na web, não no app.
- **Aberto:** a linha de base e os eventos para medir sucesso de login e reconexão do Strava ainda não estão definidos (finding R-01 da Requirements Analysis); fica para NFR Requirements.

## Mapa das histórias

| Épico | História | Persona | Prioridade | Depende de |
|---|---|---|---|---|
| 1 | US1.1 Base técnica | P2 | Must | — |
| 1 | US1.2 Atualização obrigatória e aparência | P1 | Must | US1.1 |
| 2 | US2.1 Entrar e continuar entrado | P1 | Must | US1.1 |
| 3 | US3.1 Perfil e plano | P1 | Must | US2.1, US8.1 |
| 4 | US4.1 Conversar com o coach | P1 | Must | US2.1, US9.1 |
| 5 | US5.1 Provas | P1 | Should | US2.1 |
| 6 | US6.1 Plano da semana | P1 | Must | US3.1 |
| 7 | US7.1 Atividades e evolução | P1 | Should | US8.1 |
| 8 | US8.1 Integrações | P1 | Must | US2.1 |
| 9 | US9.1 Assinatura | P1 | Must | US2.1 |
| 10 | US10.1 Configurações e conta | P1 | Must | US2.1 |
| 11 | US11.1 WhatsApp | P1 | Should | US2.1, US10.1 |
| 12 | US12.1 Lançamento | P2 | Must | histórias Must |

Caminho crítico: US1.1 → US2.1 → US8.1 → US3.1 → US6.1, com US4.1 e US9.1 em paralelo depois de US2.1, e US12.1 no fim.

## Notas INVEST

- **Independentes:** depois de US1.1 e US2.1, as histórias do corredor podem ser feitas em qualquer ordem; as dependências acima são de dados (grupo, Strava), não de código.
- **Pequenas:** por escolha (Q4), cada história é uma capacidade inteira e passa do tamanho de 1 a 3 dias. A fatia menor fica para Units Generation e Delivery Planning, guiada pela prioridade de cada critério (Q9) e pelo walking skeleton de cada capacidade.
- **Testáveis:** todo critério tem resultado observável e ao menos um caminho de erro por história; a lógica (refresh, payload do perfil, regras de tier) tem teste antes da implementação (`team-practices.md`).
