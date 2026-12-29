# Instruções de testes de integração

Estratégia: **Standard**. A cobertura vem em três camadas: integração automatizada entre unidades, integração do backend com Postgres e um checklist humano em aparelho, feito uma vez antes das lojas (`team.md`, Testing Posture).

## 1. Integração automatizada no app Flutter (VM, sem aparelho)

- **Framework:** `flutter_test` com `mocktail` e `http_mock_adapter`. Os testes montam o app de verdade (`AppHarness`), com o `NetworkCore` apontado para adaptadores falsos do dio. Rodam na VM do Dart, sem aparelho e sem rede.
- **Comando:** `cd runmind-app-flutter && flutter test test/integration`, que também roda dentro de `flutter test --coverage`.
- **Fronteiras entre unidades que cada arquivo cobre:**

| Arquivo | Fronteira |
|---|---|
| `test/integration/u1_login_chat_test.dart` | login (u1/u2) → sessão → chat (u8) → resposta do coach |
| `test/integration/u1_session_refresh_test.dart` | 401 → renovação única compartilhada → nova tentativa; `REAUTH_REQUIRED` |
| `test/integration/u2_login_test.dart` | Google, Strava e Apple → `ProviderReturns` → troca de código (contrato da u3 para a Apple) |
| `test/integration/u6_integrations_test.dart` | conectar e desconectar Strava/Garmin → `ProviderReturns` → status da sessão |
| `test/integration/u7_onboarding_test.dart` | gate do perfil de treino → onboarding → conectar apps (u6) → chat |
| `test/integration/u8_chat_test.dart` | conversas, projetos, renomear/mover por PATCH, anexos, blocos ricos |
| `test/integration/u9_plan_triage_test.dart` | plano → triagem (texto sensível nunca persistido) |
| `test/integration/u10_events_test.dart` | eventos → inscrição externa |
| `test/integration/u12_subscription_test.dart`, `u12_consumption_test.dart` | compra nativa → `/verify` (contrato da u4) → tier; consumo/RunPoints |
| `test/integration/u13_account_whatsapp_test.dart` | exclusão de conta com revogação da Apple (u3) → limpeza local → rota; WhatsApp |

- **Resultado nesta rodada:** todos passaram dentro dos 1052 testes (`test-results.md`, F3). A checagem aconteceu na VM do Dart, sem aparelho e sem navegador: é evidência de integração, não de ponta a ponta em aparelho.

## 2. Integração do backend com Postgres (`runmid-api`)

- **Pré-requisito:** um Postgres descartável em `TEST_DATABASE_URL`. Os testes nunca leem `DATABASE_URL`, e cada execução cria um schema temporário e o apaga no fim.
- **Comandos:**

```bash
createdb -h /tmp runmid_bt_tmp
export TEST_DATABASE_URL="postgres:///runmid_bt_tmp?host=/tmp&sslmode=disable"
go test ./internal/shared/adapters/... -run 'Apple|LowerEmail' -count=1          # u3: migração, índice lower(email), corrida do mesmo sub
go test ./internal/storepurchase/... -run 'Ownership|Concurrent' -count=1 -race  # u4: posse com advisory lock, sem deadlock
dropdb -h /tmp runmid_bt_tmp
```

- **Resultado nesta rodada:** 3 + 15 PASS, 0 SKIP, sem data race (`test-results.md`, G7 e G8).

## 3. Integração web ↔ app (`/.well-known`)

- **Local:** siga a seção 4 de `build-instructions.md`, com variáveis fictícias. Resultado: 7 PASS, 0 FAIL, 2 SKIP (W3b).
- **Depois do deploy da web (mantenedor):** `bash scripts/uat-well-known.sh https://runmind.com.br` cobre os itens 8 (CDN da Apple) e 9 (Digital Asset Links do Google). O NFR4.7 da u2 depende disso.

## 4. Checklist humano: rodada única em aparelho antes das lojas

Pela regra do `team.md`, isso acontece uma vez, antes da publicação, e não por fase. Use um Android de referência intermediário e um iPhone, nos sabores `staging` (release) e depois `prod`. O registro vai em `store/release-checklist.md`, etapas 13 e 14.

**Condições de entrada:** u3 e u4 em produção, com as credenciais das lojas configuradas; páginas legais no ar (`/privacidade`, `/termos`, `/exclusao-de-dados`), **incluindo a política de privacidade adiada** (AC12.1.2, NFR3.1, NFR3.2); `/.well-known` no ar com os valores reais.

| # | Item | Como | Passa quando |
|---|---|---|---|
| A1 | Sign in with Apple (u2/u3) | conta nova e conta existente com o mesmo e-mail; iPhone e Android (fluxo web) | entra na primeira tela; o e-mail oculto da Apple é aceito; nada de conta duplicada |
| A2 | Google e Strava (u2) | login em cada provedor; cancelar no meio | volta ao app pelo App Link/Universal Link; cancelar não trava a tela |
| A3 | App Links e Universal Links (u2 NFR4.7) | iOS 15 e o iOS atual, Android 9 e o Android atual | o retorno `/auth/strava/callback` e `/auth/garmin/callback` abre o app, não o navegador |
| A4 | Strava e Garmin (u6) | conectar, desconectar, reconectar; conferir o client ID do Strava contra o do backend | status correto na aba Integrações; reconexão funciona |
| A5 | Onboarding (u7) | conta nova: 10 perguntas, conectar apps, teste de 3 km e "Ainda não fiz o teste" | perfil salvo; cai no chat; o rascunho sobrevive a fechar e abrir o app |
| A6 | Chat (u8) | mensagem, anexo da galeria, vídeo do YouTube como cartão, renomear e mover conversa | resposta do coach; anexo enviado; sem câmera (só galeria) |
| A7 | Plano e triagem (u9), eventos (u10) | abrir o plano; relatar dor; abrir a inscrição de um evento | o relato não fica no aparelho; a inscrição abre fora do app |
| A8 | Compras sandbox (u12/u4) | comprar, restaurar, recusar, usar código promocional, abrir Gerenciar assinatura; Play (teste de licença) e App Store (sandbox) | o tier muda depois do `/verify`; Restaurar recupera; compra recusada não libera |
| A9 | WhatsApp (u13) | abrir o WhatsApp pelo cartão; desvincular o aparelho | abre o `wa.me` certo; a desvinculação reflete no backend |
| A10 | Exclusão de conta (u13) | conta Apple (com revogação) e conta Google; refazer o login com outro provedor | conta apagada no backend; dados locais limpos; volta à tela de login; na Apple, o token é revogado |
| A11 | Atualização forçada (M1) | backend responde 426 com `X-RunMind-Version` | aparece a tela de atualização |
| A12 | Acessibilidade | VoiceOver, TalkBack, fonte em 200% | telas legíveis e navegáveis |
| A13 | Sentry | forçar um crash no `staging` | o evento aparece com arquivo e linha (símbolos enviados) |
| A14 | Câmera / ITMS-90683 | depois do upload ao App Store Connect, ler o e-mail de processamento | sem ITMS-90683; se vier, entra `NSCameraUsageDescription` numa correção |

As medições de desempenho em aparelho (NFR9.1, NFR9.2 e NFR9.3) estão em `performance-test-instructions.md`. O `make scan-binary` no AAB/IPA reais está em `security-test-instructions.md`.

## 5. Web (`runmid-app`)

A web não tem suíte automatizada (`team.md`). A verificação é manual, com UAT: `npm run lint`, `npm run build` e o roteiro `scripts/uat-well-known.sh`, local e depois em produção.
