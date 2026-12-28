# Plano de Bolts — app RunMind em Flutter

Fontes:
- `inception/units-generation/unit-of-work.md` (unit-of-work): as 14 unidades;
- `inception/units-generation/unit-of-work-dependency.md` (unit-of-work-dependency): as arestas e o bloco `units`;
- `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map): histórias por unidade e a ordem dentro de cada uma;
- `inception/requirements-analysis/requirements.md` (requirements): FR1–FR12, NFR1–NFR10 e as restrições C-T1, C-O2;
- `inception/user-stories/stories.md` (stories): US1.1–US12.1;
- `inception/refined-mockups/mockups.md` (mockups): as telas de cada demo;
- `inception/domain-design/components.md` (components): os blocos de cada unidade;
- `inception/contract-design/contract-summary.md` (contract-summary): os contratos 1 a 10 e as perguntas em aberto;
- `inception/practices-discovery/team-practices.md` (team-practices): walking skeleton sempre, teste antes da lógica, 60% de cobertura;
- as respostas Q1–Q9 de `delivery-planning-questions.md`.

Um **Bolt** é uma passada de construção sobre uma parte do trabalho que termina em algo que roda. Aqui cada Bolt é uma unidade de trabalho [Q4], então são 14 Bolts.

## Como a construção vai rodar

- **Primeiro o esqueleto.** O Bolt 1 (U1) é o **walking skeleton**: a menor fatia que funciona de ponta a ponta. Ele passa por todas as etapas de construção e pela sua verificação antes de qualquer outra unidade começar (`team.md`, Walking Skeleton).
- **Depois, em paralelo por etapa.** Depois da U1, as unidades independentes andam juntas, etapa por etapa [Q6]. A construção ficou registrada como `stage-major` com execução `swarm`.
- **Quem decide a ordem real.** Os lotes que rodam juntos saem do grafo de `unit-of-work-dependency.md`, não deste arquivo. A ordem abaixo é a prioridade dentro de cada lote e a justificativa econômica. Ela não muda qual unidade o grafo libera primeiro.
- **Lotes que o grafo dá depois da U1:**
  - lote 2: U2, U3, U4, U5, U6, U9, U10, U12;
  - lote 3: U7, U8, U11, U13;
  - lote 4: U14.
- **Verificação de cada unidade** [Q8, Q9]: `flutter analyze`, `flutter test --coverage` e a checagem dos 60% no `runmind-app-flutter`, pelo script que a U1 cria. U3 e U4 também passam pelo `make test` do `runmid-api` no Build and Test. A U5 é conferida à mão.
- **Dentro de cada unidade:** primeiro a fatia mínima de ponta a ponta, depois a lógica com teste escrito antes, por fim as telas com testes de widget (unit-of-work-story-map, "Ordem dentro de cada unidade").

## Sequência

| # | Bolt | Unidade | Lote do grafo | Walking skeleton |
|---|---|---|---|---|
| 1 | B1 | U1 u1-esqueleto | 1 | sim |
| 2 | B2 | U5 u5-web-associacao | 2 | — |
| 3 | B3 | U3 u3-api-apple | 2 | — |
| 4 | B4 | U4 u4-api-compras | 2 | — |
| 5 | B5 | U2 u2-login | 2 | — |
| 6 | B6 | U6 u6-integracoes | 2 | — |
| 7 | B7 | U12 u12-assinatura-consumo | 2 | — |
| 8 | B8 | U9 u9-plano-triagem | 2 | — |
| 9 | B9 | U10 u10-eventos | 2 | — |
| 10 | B10 | U7 u7-onboarding | 3 | — |
| 11 | B11 | U8 u8-chat | 3 | — |
| 12 | B12 | U11 u11-atividades | 3 | — |
| 13 | B13 | U13 u13-conta-whatsapp | 3 | — |
| 14 | B14 | U14 u14-publicacao-lojas | 4 | — |

Toda aresta do grafo é respeitada: nenhum Bolt vem antes de uma unidade da qual ele depende. O porquê da ordem está em `risk-and-sequencing-rationale.md`.

## Bolts

### B1 — U1 u1-esqueleto (walking skeleton)

- **Unidades:** U1.
- **O que prova da arquitetura:** AppShell com sabores e roteador, Session no Keychain/Keystore, NetworkCore com renovação única, ProviderReturns com o retorno do Google por `runmind://` (contrato 5), e o `chat-agent` respondendo.
- **Pronto quando:**
  - o app abre no sabor `staging` com a faixa STAGING, nas duas plataformas;
  - o login com Google vai pelo navegador do sistema e grava a sessão, aceitando o retorno só com um fluxo pendente de menos de 5 minutos;
  - uma mensagem vai a `POST /api/v1/chat/message` e a resposta aparece como texto;
  - o teste de 10 × 401 → 1 refresh passa, o 426 mostra a M1 e o Sentry recebe um crash de teste sem token;
  - `make version-gate` passa, `flutter analyze` sai limpo e o script de cobertura mostra pelo menos 60%;
  - as interfaces internas `SessionState`, `ApiError`, `ProviderReturns`, `AppRoutes` e `ProfileGate` (contrato 6 e 10) existem para as outras unidades.
- **Hipótese de confiança:** a base aguenta as 13 unidades sem retrabalho, e o retorno do Google sem `state` funciona com a regra do fluxo pendente.
- **Demo:** num aparelho, abrir o app de staging, entrar com Google e trocar uma mensagem com o coach.
- **Checagem real de ponta a ponta:** o comando de verificação do Flutter mais essa demo num aparelho de verdade.
- **Pré-requisitos:** endpoints que já existem (`/api/v1/auth/google`, `/api/v1/chat/message`, refresh no `cara-cracha`); DSN do Sentry. Nenhuma outra unidade.

### B2 — U5 u5-web-associacao

- **Unidades:** U5.
- **Pronto quando:** `apple-app-site-association` e `assetlinks.json` estão servidos por HTTPS, sem redirecionamento, em `staging.runmind.com.br` e `runmind.com.br`, reivindicando `/auth/strava/callback` e `/auth/garmin/callback` (contrato 4); a política de privacidade não cita dados de Saúde; as páginas de callback da web seguem funcionando sem o app.
- **Hipótese de confiança:** os links de domínio abrem o app nas duas plataformas, o que destrava os retornos de Strava e Garmin, a maior preocupação [Q2].
- **Demo:** o validador da Apple e o `Digital Asset Links` do Google aceitam os arquivos de staging.
- **Pré-requisitos:** Team ID da Apple e SHA-256 da chave de assinatura do Play, prod e staging (`external-dependency-map.md`).

### B3 — U3 u3-api-apple

- **Unidades:** U3.
- **Pronto quando:** `POST /api/v1/auth/apple` valida o `identityToken` (assinatura, audiência, validade, `nonce`), acha ou cria a conta e devolve o mesmo `AuthResponse` dos outros logins, com os erros `INVALID_INPUT`, `INVALID_APPLE_TOKEN` e `APPLE_UNAVAILABLE` (contrato 1); `make test` passa; credenciais no Secret Manager; está no Cloud Run antes da janela de rollout.
- **Hipótese de confiança:** o Sign in with Apple, exigido pela App Store, entra sem mudar nada além desta exceção (C-T1).
- **Demo:** chamada com um token de teste da Apple devolve 200 em staging e 401 com um token adulterado.
- **Pré-requisitos:** Team ID, Key ID e chave da Apple no Secret Manager.

### B4 — U4 u4-api-compras

- **Unidades:** U4.
- **Pronto quando:** `POST /api/v1/subscriptions/verify` valida compra e restauração, trata cada `transactionId` uma vez só e atualiza o tier; os webhooks da Apple e do Google processam cada notificação uma vez, consultam a loja antes de mudar o tier e devolvem 5xx em falha (contratos 2 e 3); `make test` passa; deploy antes da janela.
- **Hipótese de confiança:** o servidor mantém o tier certo mesmo com compras repetidas e notificações fora de ordem.
- **Demo:** compra de sandbox validada duas vezes devolve o mesmo resultado; uma notificação de reembolso de teste derruba o tier.
- **Pré-requisitos:** product IDs por plataforma e tier de cada um; conta de serviço da Google Play Developer API e tópico do Pub/Sub; chave da App Store Server API.

### B5 — U2 u2-login

- **Unidades:** U2.
- **Pronto quando:** Strava (com `state`), Garmin (PKCE) e Apple (só iOS) entram pelo navegador do sistema; a ordem dos botões segue a plataforma; cancelamento, falha e 5 minutos sem retorno mostram a L6; Sair limpa a sessão; o `Reauthenticator` (contrato 7) pede login novo e retoma a ação.
- **Hipótese de confiança:** os três retornos (domínio para Strava e Garmin, SDK para Apple) chegam ao app real, não só aos dublês.
- **Demo:** num aparelho iOS e num Android, entrar com cada provedor e sair.
- **Pré-requisitos:** B2 (U5) e B3 (U3) no ar para a demo real; `redirect_uri` do Garmin registrado; client ID certo do Strava. Os testes usam dublês.

### B6 — U6 u6-integracoes

- **Unidades:** U6.
- **Pronto quando:** os cartões de Strava e Garmin vão de desconectado a conectando e terminam em conectado ou falhou com "Tentar de novo" (falha ou 30 s); o estado vem do servidor; desconectar pede confirmação; `IntegrationStatus` (contrato 8) informa as outras unidades.
- **Hipótese de confiança:** login e conexão do Strava usam o mesmo grant e o mesmo retorno sem conflito no ProviderReturns.
- **Demo:** conectar e desconectar Strava e Garmin na aba Integrações.
- **Pré-requisitos:** B2 (U5) no ar; os mesmos itens do Strava e do Garmin do B5.

### B7 — U12 u12-assinatura-consumo

- **Unidades:** U12.
- **Pronto quando:** os produtos da loja aparecem com preço da loja; a compra pela folha nativa só termina na loja depois do 200 do verify, com até 3 repetições em 503 ou sem conexão; "Restaurar compras" dá sucesso, nenhuma assinatura ou falha; "Gerenciar assinatura" abre a loja; código promocional inválido mostra o motivo; Consumo mostra saldo e gráfico de 7 dias sem a palavra "mana", com o gráfico falhando sozinho.
- **Hipótese de confiança:** a compra nativa fecha o ciclo com o servidor sem o app guardar direito de acesso.
- **Demo:** compra de sandbox no iOS e no Android muda o tier lido de `/user/me/tier`.
- **Pré-requisitos:** B4 (U4) no ar; product IDs criados nas lojas; contas de teste de sandbox.

### B8 — U9 u9-plano-triagem

- **Unidades:** U9.
- **Pronto quando:** grupo e semana (G6) aparecem; pular um dia futuro e refazer o teste de 3 km funcionam; o dia readaptado mostra planejado riscado, ajustado e motivo; o relato de dor vai com o aviso clínico fixo, e o texto nunca vai para log, Sentry ou aparelho; o dia pausado por sinal grave tem ícone e texto.
- **Hipótese de confiança:** os endpoints de grupo e triagem servem o app sem mudança de backend.
- **Demo:** abrir o plano, relatar dor num dia e ver o dia pausado.
- **Pré-requisitos:** uma conta de staging com grupo.

### B9 — U10 u10-eventos

- **Unidades:** U10.
- **Pronto quando:** a lista de `GET /api/v1/events` mostra os cards; skeleton, vazio, erro e puxar para atualizar funcionam; "Inscreva-se" abre o navegador externo.
- **Hipótese de confiança:** uma capacidade só de leitura sai inteira com o que a U1 já dá (rota, NetworkCore, DesignSystem).
- **Demo:** abrir Eventos, puxar para atualizar e abrir uma inscrição.
- **Pré-requisitos:** nenhum.

### B10 — U7 u7-onboarding

- **Unidades:** U7.
- **Pronto quando:** os passos O0–O12 rodam no tema escuro; o payload de `POST /api/v1/training/profile` passa no teste golden contra o da web; o rascunho retoma na primeira pergunta sem resposta; "Conectar apps" usa os cartões da U6; o `ProfileGate` real substitui o provisório da U1.
- **Hipótese de confiança:** uma conta nova chega ao chat com a Semana 1 sem passar pela web.
- **Demo:** conta nova de staging faz o onboarding inteiro e cai no chat.
- **Pré-requisitos:** decisão do contrato 10 (como saber que a conta tem perfil).

### B11 — U8 u8-chat

- **Unidades:** U8.
- **Pronto quando:** conversas paginadas rolam sem travar com 500 itens; criar, renomear, excluir e mover para projetos funcionam; os blocos viram widgets nativos, com renderizador restrito para tipo desconhecido; anexo de imagem validado; "Não enviada" com "Tentar de novo" e limite de 120 s; o cartão C8 navega pela rota `plans`; o alerta W13 não volta depois de dispensado.
- **Hipótese de confiança:** o chat nativo tem paridade com a web sem HTML cru.
- **Demo:** conversa com blocos de tabela e vídeo, um anexo e o limite diário mostrando os planos.
- **Pré-requisitos:** nenhum além de U1 e U6.

### B12 — U11 u11-atividades

- **Unidades:** U11.
- **Pronto quando:** Dashboard, Semana e Histórico vêm de `/api/v1/strava/activities`; o detalhe vem da API do Strava com o token curto só em memória; o histórico aguenta 500 itens; sem Strava aparece "Conecte seu Strava".
- **Hipótese de confiança:** os campos de `/strava/activities` bastam para as telas, e o resto vem do Strava sem `client_secret` no app.
- **Demo:** conta com Strava vê as três abas e um detalhe; conta sem Strava vê o CTA.
- **Pré-requisitos:** conferir no Functional Design os campos de `/strava/activities`.

### B13 — U13 u13-conta-whatsapp

- **Unidades:** U13.
- **Pronto quando:** a aba Conta mostra foto, nome, provedor, seletores de tema e idioma, links legais e versão; excluir conta segue a W7 até a L3, com reautenticação; o CTA do WhatsApp abre `wa.me` com o token; o aparelho vinculado aparece e desvincula com confirmação e reautenticação.
- **Hipótese de confiança:** a exclusão de conta, exigida pela App Store, funciona com a reautenticação da U2.
- **Demo:** excluir uma conta de staging e desvincular um aparelho de WhatsApp.
- **Pré-requisitos:** nenhum além de U1 e U2.

### B14 — U14 u14-publicacao-lojas

- **Unidades:** U14.
- **Pronto quando:** `PrivacyInfo.xcprivacy` cobre todos os SDKs; o Data Safety do Play está escrito; as notas de revisão dizem sem ATT, Sign in with Apple no iOS e sem dados de Saúde; a busca de `client_secret` e segredos no APK e no IPA passa; o passo a passo do build local a partir da tag está escrito; a rodada única em aparelho real foi feita (`team.md`, Testing Posture).
- **Hipótese de confiança:** o binário de produção é aceito na App Store e no Google Play na primeira submissão.
- **Demo:** build de produção a partir da tag enviado ao TestFlight e ao Internal do Play.
- **Pré-requisitos:** todas as unidades de tela; U3, U4 e U5 em produção; todos os itens de `external-dependency-map.md` resolvidos. A promoção do rollout fica para a Operação.
