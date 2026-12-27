# Requisitos — Reescrita do app RunMind em Flutter

Entradas: `intent-statement.md` e `scope-document.md` (Ideation), `intent-backlog.md`, `constraint-register.md`, `user-flow.md`, o mapeamento do app atual em `aidlc/spaces/default/codekb/runmid-app/` (`business-overview.md`, `architecture.md`, `code-structure.md`), `team-practices.md` (Practices Discovery) e a spec de entrada `runmind-app-flutter/.planning/REQUIREMENTS.md` (plano GSD). Respostas desta etapa em `requirements-analysis-questions.md` (Q1–Q10).

Os IDs entre parênteses no fim de cada requisito (`AUTH-01`, `CHAT-04`…) são os do plano GSD que ele cobre. Quando o plano GSD e o app atual divergem, o app atual vale (C-T5), e a correção está listada em "Correções ao plano GSD".

## Análise da intenção

- **Objetivo:** trocar o app RunMind das lojas (Next.js + Capacitor) por um app Flutter nativo com paridade total de funcionalidades, no mesmo cadastro `com.br.runmind.app`, e levar o rollout escalonado até 100% (intent-statement, scope-document).
- **Por quê:** limitações de desempenho e de integrações nativas (Health, compras no app) e risco de rejeição nas lojas (intent-statement, Q4 da Intent Capture).
- **Tipo:** reescrita de cliente (migração de plataforma), sistema inteiro do app do corredor; complexidade alta, por causa das 14 capacidades, das integrações OAuth/Health/IAP e da conformidade com as lojas.
- **Sucesso (sim/não):** paridade com o app atual; binário aceito na App Store e no Google Play; rollout em 100% (intent-statement).
- **Fora do app:** landing, lista de espera, Portal (admin e treinador) e páginas legais continuam na web (intent-statement, Q2).

## Requisitos funcionais

### FR1 — Fundação do app (backlog 1; FOUND-01..15)

- **FR1.1** O app compila e roda em iOS e Android com dois sabores: `prod` (`com.br.runmind.app`) e `staging` (`com.br.runmind.app.staging`), cada um com suas URLs de backend; o sabor `staging` mostra uma faixa "STAGING" em todas as telas. (FOUND-01, FOUND-02)
- **FR1.2** O número de build inicial (`versionCode`/`CFBundleVersion`) é estritamente maior que o do último build Capacitor em produção; `make version-gate` falha o build se não for. (FOUND-14)
- **FR1.3** O app fala com os quatro serviços (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`) por clientes HTTP separados que injetam o JWT em toda requisição, exceto no cliente de auth. (FOUND-03, FOUND-04)
  - Given 10 requisições recebem 401 ao mesmo tempo, When o refresh roda, Then sai exatamente 1 chamada de refresh e as 10 são repetidas com o token novo. (FOUND-05)
  - Given o refresh falha, When a resposta volta, Then a sessão é limpa e o app vai para o login.
- **FR1.4** Os tokens ficam só no armazenamento seguro do aparelho (Keychain/Keystore) com as chaves `runmind_access_token`, `runmind_refresh_token` e `runmind_username`. (FOUND-06)
- **FR1.5** Quando o servidor responde HTTP 426 com `X-RunMind-Version`, o app mostra uma tela de atualização obrigatória com link para a loja e não deixa seguir. (REL-04)
- **FR1.6** O app tem tema claro e escuro com os mesmos tokens de cor, espaçamento e fonte da web, seguindo o tema do sistema por padrão. (FOUND-10)
- **FR1.7** Todo texto de interface vem de arquivos de tradução, com PT-BR (padrão) e EN completos [Q4]. (FOUND-11)
- **FR1.8** Falhas e crashes são enviados ao Sentry, nos dois sabores. (FOUND-12)

### FR2 — Login e sessão (backlog 2; AUTH-01..10, STRV-10)

- **FR2.1** O corredor entra com Google, Strava ou Garmin nas duas plataformas, e também com Apple no iOS [Q5, Q9]. Não há e-mail/senha, cadastro próprio nem recuperação de senha.
  - Given o corredor está no iOS, When abre o login, Then vê Google, Strava, Garmin e Apple com a mesma hierarquia visual. Given está no Android, Then vê Google, Strava e Garmin. (AUTH-08, corrigido)
- **FR2.2** Login com Google: o app pede a URL ao `runmid-api` (`/api/v1/auth/google`), abre no navegador do sistema e recebe os tokens no retorno. (AUTH-01)
- **FR2.3** Login com Strava e com Garmin: o app monta a URL de autorização (Strava com `state`; Garmin com PKCE), abre no navegador do sistema e troca o código no `runmid-api` (`/api/v1/auth/strava`, `/api/v1/auth/garmin`). O retorno chega ao app por Universal Link/App Link em `runmind.com.br` (FR8.5). (AUTH-02, AUTH-10, corrigido para iOS também)
- **FR2.4** Login com Apple no iOS: o app envia o `identityToken` para o `runmid-api` (`/api/v1/auth/apple`), uma das duas mudanças de backend permitidas (C-T1). (AUTH-03)
- **FR2.5** Cada provedor tem estado de carregamento próprio; em falha ou cancelamento o app mostra uma mensagem única de erro (tela L6) e volta ao login. Given o retorno do provedor não chega em 5 minutos, Then o carregamento termina com a mensagem de erro.
- **FR2.6** A sessão persiste entre aberturas do app; o perfil (`sub`, `username`, `email`, `exp`) vem do próprio JWT. (AUTH-04, AUTH-09)
- **FR2.7** Sair limpa o armazenamento seguro, cancela as requisições em andamento e leva ao login. (AUTH-06)
- **FR2.8** Na primeira abertura depois de atualizar do app Capacitor, sem sessão salva, o app mostra uma vez o aviso "RunMind foi reescrito — entre novamente" (tela W14) antes do login. (AUTH-07)
- **FR2.9** O login fica aberto desde a primeira versão nas lojas; o app não reproduz o bloqueio de lançamento da web [Q3].
- **FR2.10** Ações sensíveis que o servidor recusa com `REAUTH_REQUIRED` (excluir conta, desvincular WhatsApp) pedem um login novo e retomam a ação depois dele, sem o corredor refazer o caminho.

### FR3 — Onboarding (backlog 10; ONBD-01..05)

- **FR3.1** Conta sem perfil de treino entra no onboarding com os mesmos passos do app atual: boas-vindas, perguntas do perfil (nível, km semanais, maior distância, pace de 5 km, objetivo/distância, dias preferidos, dia do longão, lesões, outras atividades, preferência de treino, força), conectar apps, teste de 3 km, criação do plano e Semana 1 (telas O0–O12). (ONBD-01)
- **FR3.2** O perfil é enviado a `POST /api/v1/training/profile` com o mesmo payload da web; um teste golden compara o payload gerado com o da web. (ONBD-03)
- **FR3.3** O passo "Conectar apps" mostra Saúde, Strava e Garmin; quem entrou com Strava ou Garmin já vê esse provedor como conectado. (ONBD-05, ampliado com Garmin [Q10])
- **FR3.4** Given o corredor pula o teste de 3 km, Then o plano é criado sem o tempo (O10b). Given o envio do perfil falha, Then o app mostra o erro com "Tentar de novo" e mantém as respostas (O10c).
- **FR3.5** Ao terminar, o corredor chega ao chat com o plano da Semana 1 (C2). (ONBD-04)

### FR4 — Chat com o coach (backlog 3; CHAT-01..09)

- **FR4.1** O chat é a tela inicial pós-login; o menu lateral leva a Chat, Plano de treino, Treino, Eventos e Configurações.
- **FR4.2** O corredor vê a lista de conversas (paginada), abre uma conversa e inicia uma nova. (CHAT-01, CHAT-02)
- **FR4.3** O envio é uma requisição bloqueante a `POST /api/v1/chat/message`, com estado de carregamento até a resposta completa; não há streaming. (CHAT-06, CHAT-07)
- **FR4.4** A resposta do coach é renderizada como widgets nativos por tipo de bloco (parágrafo, lista, tabela, vídeo e os demais tipos do backend), nunca como HTML cru; tipo desconhecido cai num renderizador restrito de fallback. (CHAT-04, CHAT-05)
- **FR4.5** Projetos e pastas (com ícone) para organizar conversas, com paridade com a web [Q1]. (CHAT-09, corrigido)
- **FR4.6** Anexo de imagens na mensagem (`/message/attachments`), com paridade com a web [Q1]. (CHAT-09, corrigido)
- **FR4.7** Given o limite diário acabou (HTTP 429 ou mana esgotada), When o corredor envia, Then aparece o aviso de limite com o botão "Fazer upgrade", que abre os planos. (CHAT-08)
- **FR4.8** Given nenhuma integração está conectada, When o corredor abre o chat, Then aparece o alerta de integração; ao dispensá-lo, ele não volta. (backlog 12)

### FR5 — Eventos (backlog 4; EVT-01..06)

- **FR5.1** A tela de eventos lista `GET /api/v1/events` em cards (capa, título, data, cidade/UF, descrição, distâncias, desconto quando houver). (EVT-01)
- **FR5.2** Carregamento com skeleton, vazio com "Nenhum evento no momento. Volte em breve!", erro com "Tentar novamente" e puxar para atualizar. (EVT-02..04, EVT-06)
- **FR5.3** "Inscreva-se" abre o link do evento no navegador externo. (EVT-05)

### FR6 — Plano de treino e Meu Grupo (backlog 5 e 11; TRIA-01..03)

- **FR6.1** O corredor vê seu grupo e o calendário/semana do plano (tela G6).
- **FR6.2** O corredor pode pular um dia de treino e refazer o teste de 3 km.
- **FR6.3** Um dia readaptado mostra "planejado vs ajustado": o planejado riscado, o ajustado e o motivo. (TRIA-02)
- **FR6.4** O corredor relata dor/lesão num dia, em texto livre, com o aviso fixo "A Runmind não presta atendimento clínico; isso não substitui avaliação médica.", enviado a `POST /api/v1/corredor/triage`. (TRIA-01)
- **FR6.5** Given o sinal é classificado como grave, Then o treino do dia fica pausado com a mensagem de que o responsável técnico vai revisar. (TRIA-03)

### FR7 — Treino (backlog 10; TRAN-01..06, STRV-08..09)

- **FR7.1** As abas Dashboard, Semana e Histórico mostram as atividades e métricas semanais com gráficos; o histórico é paginado e cada atividade tem tela de detalhe com as mesmas métricas da web. (TRAN-01..05, STRV-08, STRV-09)
- **FR7.2** Os dados vêm do `runmid-api`, não da API do Strava direto [Q6].
- **FR7.3** Sem Strava conectado, as telas mostram o CTA "Conecte seu Strava". (TRAN-06)

### FR8 — Integrações (backlog 6, 7, 8; STRV-01..07, STRV-10, HLTH-01..09)

- **FR8.1** Strava: conectar (navegador do sistema, nunca WebView), desconectar e ver o estado sincronizado com o `runmid-api`; login e conexão usam o mesmo grant e o mesmo callback. O código é trocado no servidor; o app nunca tem o `client_secret`. (STRV-01, STRV-02, STRV-04, STRV-05, STRV-07, STRV-10)
- **FR8.2** Saúde: conectar HealthKit (iOS) ou Health Connect (Android) lendo só Steps, Distance, HeartRate, ExerciseSession, TotalCaloriesBurned e Speed, sincronizando só com o app aberto; o Strava é a fonte das corridas. (HLTH-01, HLTH-02, HLTH-07..09)
- **FR8.3** Garmin: cartão para conectar e desconectar nas duas plataformas [Q10].
- **FR8.4** Cada cartão passa por "Conectando" e termina em "Conectado" ou "Falhou" com "Tentar de novo"; se a permissão de Saúde for negada, aparece a explicação e um atalho para os ajustes do sistema.
- **FR8.5** `apple-app-site-association` e `assetlinks.json` ficam hospedados em `runmind.com.br` e `staging.runmind.com.br`, liberando o retorno de Strava e Garmin (login e conexão). (STRV-03)

### FR9 — Assinatura, RunPoints e códigos promocionais (backlog 9; SUBS-01..09, PNTS-01..03)

- **FR9.1** A tela de planos lista os produtos da loja com os mesmos product IDs de hoje e compra pela folha nativa (StoreKit/Play Billing). (SUBS-01, SUBS-04)
- **FR9.2** Cada compra ou restauração é validada no `runmid-api` (`/api/v1/subscriptions/verify`), a segunda mudança de backend permitida, que também recebe as notificações da App Store e do Google Play. (SUBS-02, SUBS-03)
- **FR9.3** O tier vem só de `/api/v1/subscriptions/user/me/tier`; o app não guarda direito de acesso em paralelo. (SUBS-06)
- **FR9.4** "Restaurar compras" em Configurações e na tela de planos; no primeiro login depois da migração o app restaura sozinho. Given um assinante do app Capacitor instala o Flutter, When entra, Then o tier é pago e o paywall não aparece. (SUBS-05, SUBS-07)
- **FR9.5** "Gerenciar assinatura" abre a tela de assinaturas da loja; checkout e portal do Stripe ficam só na web. (SUBS-08)
- **FR9.6** O corredor aplica um código promocional na tela de planos; código inválido mostra o motivo e mantém o texto digitado.
- **FR9.7** A aba Consumo mostra o saldo de RunPoints e o gráfico de 7 dias; a palavra "mana" não aparece na interface. (PNTS-01..03)

### FR10 — Configurações e conta (backlog 10; SETT-01..06, LEGL-01)

- **FR10.1** Configurações tem as abas Integrações (com WhatsApp), Planos, Consumo e Conta, mais o seletor de idioma PT-BR/EN com troca imediata [Q4]. (SETT-01..04)
- **FR10.2** O rodapé mostra a versão e o número de build. (SETT-06)
- **FR10.3** Privacidade, Termos e Exclusão de dados abrem as páginas de `runmind.com.br` no navegador do app (C-R3). (LEGL-01)
- **FR10.4** Excluir conta pede confirmação nomeando o que será apagado, faz o login novo se o servidor pedir (FR2.10) e termina na tela "Conta excluída" (L3).

### FR11 — WhatsApp (backlog 13)

- **FR11.1** O CTA abre a conversa do RunMind no WhatsApp (`wa.me` com o token de inicialização).
- **FR11.2** O corredor vê o aparelho WhatsApp vinculado (um por conta) e pode desvincular, com confirmação e login novo quando o servidor pedir (FR2.10).

### FR12 — Lançamento nas lojas (backlog 14; REL-01..06, SUBS-09, LEGL-02)

- **FR12.1** O binário vai com `PrivacyInfo.xcprivacy` cobrindo todos os SDKs, Data Safety do Play preenchido do zero, declarações de Saúde nas duas lojas e notas de revisão (sem ATT; login social com Sign in with Apple no iOS; dados de saúde só com consentimento). (REL-01..03, HLTH-03, HLTH-04)
- **FR12.2** A política de privacidade na web lista os tipos de dados de Saúde lidos. (LEGL-02)
- **FR12.3** O rollout é promovido pelo mantenedor: 7 dias Internal → 7 dias 20% → 100%, e cada degrau só avança com os critérios de NFR7. (REL-05)
- **FR12.4** O RevenueCat é desligado só depois dos 100%, com a checagem de que todo assinante está refletido no `runmid-api`. (SUBS-09)

## Requisitos não funcionais

- **NFR1 — Compatibilidade:** iOS 15 ou mais e Android 9 (API 28) ou mais; abaixo disso a loja não oferece a instalação [Q7].
- **NFR2 — Segurança:** tokens só no armazenamento seguro, nunca em URL, log ou Sentry; `client_secret` ausente no binário (checado por busca no APK/IPA antes de cada envio, STRV-06); toda chamada em HTTPS com timeout.
- **NFR3 — LGPD e dados de saúde:** só os seis tipos de FR8.2; sem `READ_HEALTH_DATA_IN_BACKGROUND` e sem `FOREGROUND_SERVICE_HEALTH`; textos de permissão em PT-BR e EN (C-R1; HLTH-03..06).
- **NFR4 — Confiabilidade da sessão:** o teste de FR1.3 (10 × 401 → 1 refresh) passa; nenhuma tela trava sem saída em erro de rede: todo erro mostra mensagem e ação.
- **NFR5 — Qualidade do código:** cobertura de linhas do Flutter ≥ 60%, checada pelo script local antes da tag de versão; `flutter analyze` sem erros com `very_good_analysis`; lógica com teste escrito antes (team-practices).
- **NFR6 — Internacionalização:** 100% dos textos de interface nos arquivos ARB em PT-BR e EN; nenhuma string fixa no código [Q4].
- **NFR7 — Critério de rollout:** em cada degrau, sessões sem crash, sucesso de login e reconexão do Strava ficam iguais ou melhores que as do app Capacitor no mesmo período; se algum piorar, o rollout pausa [Q8].
- **NFR8 — Observabilidade:** crashes no Sentry com versão e sabor; os três números de NFR7 são lidos nos consoles das lojas e no Sentry a cada degrau.
- **NFR9 — Desempenho:** abertura a frio até a primeira tela em ≤ 3 s num Android intermediário (hipótese, ver Assumptions); listas (conversas, histórico) rolam sem travar com 500 itens.
- **NFR10 — Acessibilidade:** todos os botões têm rótulo para leitor de tela; o layout aguenta fonte do sistema em 200% sem cortar ações; estado nunca é indicado só por cor.

## Restrições

- Backend congelado, exceto o endpoint de Sign in with Apple e a validação de compras nativas no `runmid-api` (C-T1); nenhum deploy de backend durante o rollout (C-O2, REL-06).
- Infraestrutura só no Google Cloud (C-T3).
- Mesmo app nas lojas, `com.br.runmind.app` (C-R4); App Store exige Sign in with Apple, URL de privacidade e exclusão de conta (C-R2).
- Construção do zero: o código do runmind-app-flutter não é reaproveitado; o plano GSD é a spec (scope-document, Q1).
- Práticas do time (team-practices): push direto em `main`; build local a partir de tag; sem Codemagic e sem CI para o app; uma rodada em aparelho real antes do envio; walking skeleton em cada capacidade.

## Correções ao plano GSD

- CHAT-09 (projetos, pastas, anexos) sai da v2 e entra na v1 (FR4.5, FR4.6) [Q1].
- AUTH-08/AUTH-10: Garmin também no iOS; Apple só no iOS (FR2.1) [Q5, Q9].
- Fora de escopo do GSD que contradiz requisitos: "esquema `runmind://` fora de escopo" contradiz AUTH-01 (o retorno do Google usa esse esquema, emitido pelo backend) — vale AUTH-01; "simulated typing → usar SSE" contradiz CHAT-06 (não há streaming) — vale CHAT-06.
- REL-03 dizia "sem social login" — o app é só login social (FR12.1).
- FOUND-02, SETT-05 e REL-05 citam RevenueCat — o RevenueCat sai (FR9); FOUND-13 (CI Codemagic) e o piso de 80% do escopo `mvp` dão lugar ao build local e aos 60% (team-practices).

## Assumptions

- A tela "Instalar app" (PWA) da web não tem equivalente no app nativo; a necessidade some com a loja. [assumption]
- O `runmid-api` já tem endpoints para listar atividades e detalhes; se não tiver, a fase de design traz a decisão de volta, porque o backend não pode mudar [Q6]. [assumption]
- O número de NFR9 (3 s) é uma proposta para medir a motivação de desempenho; pode ser corrigido no gate. [assumption]
- Push notifications seguem na v2 (PUSH-01/02 do GSD), porque o app atual não as tem. [assumption]
- Dados de Saúde lidos pelo app são enviados ao backend pelo mesmo contrato do Google Health da web. [assumption]

## Fora do escopo

- Landing, lista de espera [Q2], Portal (admin e treinador) e páginas legais renderizadas no app.
- Bloqueio de login até o lançamento [Q3].
- Streaming de resposta no chat, login com e-mail/senha, outros provedores OAuth, ATT, Crashlytics, versão web do Flutter, leitura de Saúde em segundo plano.
- Mudanças de backend além das duas exceções; funcionalidades novas além da paridade, exceto Sign in with Apple e o inglês com seletor [Q4].

## Open questions

- Confirmar na fase de design os endpoints de atividades do `runmid-api` (FR7.2).
- Confirmar as versões mínimas do app Capacitor atual frente a NFR1, para saber se algum usuário fica sem atualização.
- O client ID do Strava de produção diverge entre `cloudbuild.yaml` (263776) e `scripts/deploy.sh` (165299); o app precisa do valor certo para FR2.3/FR8.1 (team-practices).
