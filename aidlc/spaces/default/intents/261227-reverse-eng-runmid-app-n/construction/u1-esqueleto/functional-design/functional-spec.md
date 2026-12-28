# Especificação funcional — U1 u1-esqueleto

Fontes:
- `inception/units-generation/unit-of-work.md` (unit-of-work): o que a U1 entrega e suas notas;
- `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map): a divisão de US1.1, US1.2, US2.1, US4.1 e US10.1 e a ordem dentro da U1;
- `inception/user-stories/stories.md` (stories): os critérios AC1.1.x, AC1.2.x, AC2.1.x, AC4.1.x e AC10.1.x;
- `inception/requirements-analysis/requirements.md` (requirements): FR1, FR2.2, FR2.6, FR2.9, FR4.1, FR4.3, NFR1, NFR2, NFR4–NFR10;
- `inception/domain-design/components.md` (components): AppShell, DesignSystem, AppPreferences, Session, NetworkCore, ProviderReturns, Login e Chat;
- `inception/contract-design/contract-summary.md` (contract-summary): contrato 5 (retorno do Google por `runmind://`), contratos 6 e 10 (interfaces internas), endpoints existentes e a política de erros;
- as respostas Q1–Q6 de `functional-design-questions.md`.

A U1 é uma unidade `ui`: não tem `entities.md` nem `rules.md`. Este arquivo é a fonte de verdade para os fluxos e as máquinas de estado da unidade. As regras de negócio aparecem como regras numeradas `R1`…`R15` dentro de cada seção. As telas e componentes estão em `frontend-components.md`.

Histórias desta unidade (stories): US1.1 e US1.2 inteiras; de US2.1, só Google e sessão persistente; de US4.1, só a tela inicial, o menu e o envio mínimo; de US10.1, só a casca das abas.

## 1. Escopo da fatia

**De ponta a ponta:** abrir o app no sabor `staging` → entrar com Google pelo navegador do sistema → sessão gravada no Keychain/Keystore → enviar uma mensagem ao `chat-agent` → ver a resposta como texto.

**Também prova sozinha:** renovação única (10 × 401 → 1 refresh), M1 no 426, envio ao Sentry, tema claro/escuro, PT-BR/EN e as checagens locais (`make version-gate`, cobertura de 60%).

**Fica para outras unidades:** Strava, Garmin, Apple, L6 e Sair (U2); lista, abertura e criação de conversas, blocos, anexos, limite e alerta (U8); seletores de tema e idioma, links legais, versão no rodapé e exclusão (U13); o `ProfileGate` real (U7).

## 2. Arranque do app

1. Lê a configuração do sabor (`AppBuildInfo`: sabor, versão, build, URLs dos serviços).
2. Lê as preferências do aparelho (tema, idioma) e a versão mínima guardada.
3. Se há versão mínima guardada e a versão instalada é menor, vai direto para a M1 e para aqui (R15).
4. Lê a sessão do armazenamento seguro.
   - Sem tokens → L1.
   - Com tokens → lê o perfil do JWT. Se o `exp` já passou, tenta uma renovação (seção 5): deu certo, segue; recusada pelo `cara-cracha`, L1 com a faixa de sessão encerrada (R13); falha transitória (sem rede, tempo limite, 5xx), mantém os tokens, vai para o chat com a faixa "Sem conexão" ou de erro, e a renovação roda de novo na próxima chamada (R13a).
4a. Se o app foi aberto por um link `runmind://oauth/callback` (arranque a frio), o link é entregue ao ProviderReturns antes da guarda de rotas (R7a).
5. Com sessão, pergunta ao `ProfileGate` se a conta tem perfil. Na U1 a resposta é sempre sim (contrato 10, provisório), então vai para o chat (C2).

- **R1.** O sabor `staging` mostra a faixa "STAGING" sobre todas as telas, inclusive M1 e L1; o sabor `prod` nunca a mostra. Cada sabor só fala com as URLs do seu ambiente (AC1.1.1, FR1.1).
- **R2.** Nada do arranque espera rede antes de desenhar a primeira tela, exceto a renovação do passo 4, que mostra o carregamento enquanto roda. A U1 não tem meta numérica de abertura a frio: o tempo é medido e registrado no checkpoint da U1, e a meta é decidida antes da U14 (NFR9.1 em `nfr-requirements`; isso substitui os 3 s de AC1.1.7 e NFR9 para a U1).
- **R3.** iOS abaixo de 15 e Android abaixo de 9 (API 28) não instalam: as versões mínimas ficam declaradas no projeto nativo (AC1.1.6, NFR1).

## 3. Guarda de rotas

| Situação | Rotas acessíveis | Para onde vai |
|---|---|---|
| Versão abaixo da mínima | só `forceUpdate` | M1 |
| Sem sessão | só `login` | L1 |
| Com sessão, sem perfil | só `onboarding` | rota do onboarding (U7); na U1 nunca acontece |
| Com sessão e perfil | todas, menos `login` e `onboarding` | `chat` |

- **R4.** A guarda reavalia a cada mudança de sessão, de perfil ou de versão mínima. Uma rota que fica proibida tira o corredor da tela na hora, sem animação (interaction-spec).
- **R5.** Toda rota de `AppRoutes` existe desde a U1. As que a unidade dona ainda não registrou abrem a tela "Em breve" com voltar para o chat [Q2]. Uma unidade registra a sua tela pelo nome da rota, nunca importando a tela de outra (contrato 6).

## 4. Login com Google

```mermaid
sequenceDiagram
  participant C as Corredor
  participant L as Login (L1/L4)
  participant PR as ProviderReturns
  participant API as runmid-api
  participant B as Navegador do sistema
  participant S as Session
  C->>L: toca "Entrar com Google"
  L->>API: GET /api/v1/auth/google
  API-->>L: URL de autorização
  L->>PR: register(google, login)
  L->>B: abre a URL
  B-->>PR: runmind://oauth/callback?accessToken=…
  PR->>PR: casa com o fluxo pendente (menos de 5 min)
  PR->>S: save(tokens)
  S-->>L: sessão autenticada
  L->>C: chat (C2), fade de 300 ms
```

<!-- Texto alternativo: o corredor toca em Entrar com Google; o Login pede a URL ao runmid-api, registra um fluxo pendente no ProviderReturns e abre o navegador do sistema; o retorno runmind://oauth/callback chega ao ProviderReturns, que o casa com o fluxo pendente de menos de 5 minutos e grava os tokens na Session; o Login leva ao chat. -->

**Estados do botão de login:** `pronto` → toque → `abrindo` (L4: spinner, "Conectando com Google…" e [ Cancelar ]) → `pronto` com sessão criada (vai ao chat), ou `pronto` de novo em falha ou cancelamento.

- **R6.** A L1 da U1 mostra só "Entrar com Google" [Q1]. Não há e-mail/senha nem bloqueio de lançamento (FR2.9, AC2.1.7). O login é sempre no tema claro (mockups).
- **R7.** Um retorno `runmind://oauth/callback` só é aceito se houver um fluxo pendente do Google com propósito login, aberto há menos de 5 minutos, se `accessToken`, `refreshToken`, `userId` e `username` vierem preenchidos, se o `accessToken` for um JWT legível com `exp` no futuro e se o `username` do link for igual ao do JWT. Aceito: grava os tokens, encerra o fluxo e fecha o navegador. Recusado: descarta sem gravar nada (contrato 5).
- **R7a. Ciclo de vida do fluxo pendente.** O `PendingProviderFlow` (provedor, propósito, `startedAt`, `expiresAt`) é gravado no armazenamento seguro do aparelho ao abrir o navegador, sem nenhum token, e apagado quando o retorno é aceito, quando o corredor cancela ou quando passa de 5 minutos. Assim, se o sistema encerra o processo do app com o navegador aberto, o retorno que chega no arranque a frio ainda casa com o fluxo gravado e o corredor entra. O link recebido com o app em segundo plano ou no arranque a frio vai ao ProviderReturns antes da guarda de rotas; sem fluxo válido, é descartado e o app abre na L1 sem mensagem. Só um fluxo do Google fica pendente por vez: um novo toque substitui o anterior.
- **R8.** A URL do retorno e seus parâmetros nunca vão para log, Sentry ou analytics (contrato 5, NFR2).
- **R9.** Cancelamento: no iOS, o fim da sessão de autenticação sem retorno é o cancelamento; no Android, o app voltar ao primeiro plano sem retorno em até 3 s conta como cancelamento; em qualquer plataforma, [ Cancelar ] na L4 cancela. Cancelar devolve o botão a `pronto` sem mensagem e apaga o fluxo pendente. Falha ou 5 minutos sem retorno devolvem o botão a `pronto` com a faixa de erro (`StatusBanner` error) na L1. Enquanto `abrindo`, um segundo toque no botão não abre outro fluxo. **Desvio provisório:** o contrato 5 manda o Login mostrar a L6 quando o fluxo expira; a U1 mostra a faixa de erro na L1, e a U2 troca essa faixa pela L6.

**Risco aceito (contrato 5):** o retorno do Google não tem `state`; outro app que registre `runmind://` pode receber os tokens. O fluxo pendente e os 5 minutos reduzem o risco, sem eliminá-lo.

## 5. Sessão e renovação

```mermaid
stateDiagram-v2
  [*] --> unauthenticated
  unauthenticated --> authenticated: save(tokens)
  authenticated --> refreshing: 401 comum
  refreshing --> authenticated: refresh ok
  refreshing --> ended: refresh recusado (401/400) ou 401 de novo depois da repetição
  refreshing --> authenticated: falha transitória (sem rede, tempo limite, 5xx), tokens mantidos
  authenticated --> ended: signOut (U2) ou conta excluída (U13)
  ended --> unauthenticated: tokens limpos
```

<!-- Texto alternativo: sem sessão, gravar tokens leva a autenticado; um 401 comum leva a renovando; renovação ok volta a autenticado; recusa do refresh ou um segundo 401 depois da repetição levam a encerrado; falha transitória volta a autenticado com os tokens mantidos e o erro na tela; sair ou excluir conta também levam a encerrado; encerrado limpa os tokens e volta a sem sessão. -->

- **R10.** Tokens ficam só no Keychain/Keystore, nas chaves `runmind_access_token`, `runmind_refresh_token` e `runmind_username`, e nunca em URL, log ou Sentry (AC1.1.4, FR1.4). O valor de `runmind_username` sai do JWT, não do link de retorno.
- **R11.** O perfil (`sub`, `username`, `email`, `exp`) vem do próprio JWT, sem chamada ao servidor (FR2.6). Fechar e reabrir o app mantém a sessão (AC2.1.5, parte da U1).
- **R12.** Renovação única: enquanto uma chamada a `POST /api/auth/refresh` no `cara-cracha` está em curso, todo pedido de renovação espera essa mesma chamada. 10 respostas 401 ao mesmo tempo geram exatamente 1 refresh, e as 10 chamadas são repetidas uma vez com o token novo (AC1.1.3, NFR4).
- **R12a.** Se a chamada repetida depois da renovação volta 401 de novo, não há segunda renovação: a chamada termina com `unauthorized` e a sessão encerra como em R13.
- **R13.** Renovação recusada pelo `cara-cracha` (401 ou 400) encerra a sessão com motivo `expired`: limpa os tokens, cancela as chamadas em curso e leva à L1 com a faixa "Sua sessão terminou. Entre de novo." [Q4]. Encerramento por sair ou por conta excluída não mostra essa faixa.
- **R13a.** Falha transitória da renovação (sem rede, tempo limite, 5xx) não encerra a sessão: os tokens ficam, as chamadas que esperavam a renovação terminam com `noConnection`, `timeout` ou `server`, a tela mostra a faixa com [ Tentar de novo ], e a próxima chamada tenta renovar de novo. Assim, abrir o app sem rede com o token vencido mantém o corredor entrado (AC2.1.5).

## 6. Rede e erros

Os clientes HTTP existem para `runmid-api`, `chat-agent` e `backoffice`; o refresh no `cara-cracha` é da Session (components). Toda chamada devolve um resultado tipado com `ApiError` (contrato 6).

| Resposta | `ApiError` | O que acontece |
|---|---|---|
| sem rede | `noConnection` | faixa "Sem conexão" com [ Tentar de novo ]; o que está na tela continua |
| passou do tempo limite (30 s; 120 s no envio do chat) | `timeout` | faixa de erro com [ Tentar de novo ] |
| 401 comum | `unauthorized` se a renovação for recusada ou a repetição voltar 401 | renova (R12) e repete uma vez; segundo 401 encerra a sessão (R12a) |
| 401 com `REAUTH_REQUIRED` | `reauthRequired` | não repete; quem chamou decide (U2) |
| 426 com `X-RunMind-Version` | `upgradeRequired(minVersion)` | M1 (R14) |
| 429 | `rateLimited` | tratado pela U8; na U1, faixa de erro |
| 5xx | `server(status)` | faixa de erro com [ Tentar de novo ] |
| 4xx com corpo de erro | `invalid(code, message)` | mensagem e ação na tela que chamou |

- **Todas as chamadas:** HTTPS e um tempo limite. Nenhuma tela fica sem saída: todo erro mostra mensagem e ação (NFR4).
- **Corpo inesperado:** status e tipo de conteúdo conferidos antes de ler; campo desconhecido é ignorado (contract-summary, regras de mudança).

## 7. Atualização obrigatória (M1)

- **R14.** Uma resposta 426 com `X-RunMind-Version` em qualquer chamada leva à M1, que substitui a pilha inteira e bloqueia toda outra rota (AC1.2.1, FR1.5). A M1 tem só [ Abrir a loja ], que abre a página do app na loja do aparelho; se a loja não abrir, o botão continua ativo.
- **R15.** O app guarda a versão mínima pedida e, nas aberturas seguintes, vai direto para a M1 enquanto a versão instalada for menor [Q6]. Quando a versão instalada alcança a mínima, o valor guardado é apagado e o app abre normalmente. Um `X-RunMind-Version` ilegível ainda leva à M1, sem guardar valor.

## 8. Chat mínimo

```mermaid
stateDiagram-v2
  [*] --> vazio
  vazio --> enviando: envia texto
  enviando --> respondido: resposta completa
  enviando --> falhou: erro ou 120 s
  falhou --> enviando: Tentar de novo
  respondido --> enviando: envia outra mensagem
```

<!-- Texto alternativo: a conversa começa vazia; enviar leva a enviando; a resposta completa leva a respondido, erro ou 120 segundos levam a falhou; Tentar de novo volta a enviando; de respondido, outra mensagem volta a enviando. -->

1. Depois do login, a tela inicial é o chat (C2), com o menu lateral (C9) levando a Chat, Plano de treino, Treino, Eventos e Configurações (AC4.1.1, FR4.1).
2. Cada abertura do app começa uma conversa nova; as mensagens seguintes da mesma abertura vão para ela [Q3]. O identificador da conversa fica só em memória.
3. O envio é `POST /api/v1/chat/message`, bloqueante, sem streaming (FR4.3). O campo fica bloqueado e aparecem três pontos com "O coach está escrevendo" para o leitor de tela.
4. A resposta aparece como texto simples. Os blocos nativos são da U8.
5. Em erro ou depois de 120 s, a mensagem do corredor fica na tela com "Não enviada" e [ Tentar de novo ], e o texto não se perde (AC4.1.3, parte da U1).
6. Texto vazio ou só com espaços não é enviado. Um segundo toque em enviar durante `enviando` não envia de novo.
7. **Risco aceito no reenvio:** se a primeira tentativa passou de 120 s mas o servidor a processou, o [ Tentar de novo ] pode criar uma segunda conversa ou repetir a mensagem. Na U1 isso é aceito; se a primeira resposta trouxer o identificador da conversa, o reenvio usa esse identificador. A forma definitiva de reenviar sem duplicar fica com a U8.

## 9. Configurações (casca)

- A tela de Configurações tem as abas Integrações, Planos, Consumo e Conta (AC10.1.1). Cada aba abre "Em breve" até a unidade dona registrar a sua tela [Q2]: U6 e U13 (Integrações e WhatsApp), U12 (Planos e Consumo), U13 (Conta).

## 10. Preferências, tema e idioma

- **Tema:** Sistema (padrão), Claro ou Escuro, com os tokens da web (AC1.2.2, FR1.6). A mudança do tema do sistema é seguida na hora. O seletor é da U13; a U1 guarda, publica e aplica.
- **Idioma:** PT-BR (padrão) e EN. Todo texto da interface vem dos arquivos ARB; nenhuma string fixa no código (AC1.2.3, NFR6). Texto que vem do servidor segue em português.
- **Exceções do design:** login sempre claro, onboarding sempre escuro (mockups).

## 11. Erros e falhas no Sentry

- Crash ou exceção não tratada em qualquer sabor chega ao Sentry com versão, build, sabor e aparelho (AC1.1.5, FR1.8).
- O único identificador do corredor no evento é o `sub` do JWT [Q5]. Nome, e-mail, username, tokens, URLs de retorno e texto de mensagens nunca vão.
- Sem DSN configurado para o sabor, o envio fica desligado e o app funciona normalmente.

## 12. Checagens locais

- **`make version-gate`:** falha o build, dizendo o número esperado, se o número de build for menor ou igual ao do último build Capacitor em produção (AC1.1.2, FR1.2).
- **`scripts/check_coverage.sh <piso>`:** lê o relatório de `flutter test --coverage`, ignora arquivos gerados (`*.g.dart`, `*.freezed.dart`, l10n) e falha se a cobertura de linhas ficar abaixo do piso. Com `flutter analyze`, é o que precisa passar para a tag de versão ser criada (AC1.1.8, NFR5). É a parte final do comando de verificação de cada unidade.

## 13. Resumo das regras

| Regra | O quê | Critério |
|---|---|---|
| R1 | Faixa STAGING e URLs por sabor | AC1.1.1 |
| R2 | Arranque sem esperar rede; abertura medida, sem meta na U1 | AC1.1.7 |
| R3 | iOS 15 e Android 9 no mínimo | AC1.1.6 |
| R4 | Guarda reavalia a cada mudança | AC4.1.1 |
| R5 | Rotas reservadas com "Em breve" | AC4.1.1, AC10.1.1 |
| R6 | L1 só com Google, sem bloqueio | AC2.1.7 |
| R7 | Retorno do Google só com fluxo pendente e parâmetros completos | AC2.1.2 |
| R7a | Fluxo pendente gravado; arranque a frio e processo encerrado | AC2.1.2 |
| R8 | URL de retorno fora de log | AC1.1.4 |
| R9 | Cancelamento, falha e expiração voltam o botão a pronto | AC2.1.2 |
| R10 | Tokens só no Keychain/Keystore; username do JWT | AC1.1.4 |
| R11 | Perfil do JWT e sessão persistente | AC2.1.5 |
| R12 | 10 × 401 → 1 refresh | AC1.1.3 |
| R12a | Segundo 401 encerra a sessão | AC1.1.3 |
| R13 | Recusa do refresh encerra a sessão com faixa | AC1.1.3 |
| R13a | Falha transitória mantém a sessão | AC2.1.5 |
| R14 | 426 leva à M1 | AC1.2.1 |
| R15 | Versão mínima guardada | AC1.2.1 |

## 14. Testes da lógica (antes da implementação)

Pela Testing Posture do time, estes testes são escritos antes do código e começam falhando: renovação única (10 × 401 → 1 refresh; refresh recusado encerra a sessão; falha transitória mantém os tokens; segundo 401 depois da repetição encerra), guarda de rotas (as quatro situações da seção 3), 426 (M1 imediata e versão mínima guardada), casamento do retorno do Google (aceito, sem fluxo, expirado, JWT ilegível, parâmetro faltando, username diferente do JWT, arranque a frio com fluxo gravado), cancelamento (iOS e Android) e leitura do perfil do JWT. As telas recebem testes de widget depois de prontas.

## Assumptions

- `POST /api/v1/chat/message` sem identificador de conversa cria uma conversa nova e devolve o identificador; o formato é conferido no código do `chat-agent` na geração de código. [assumption]
