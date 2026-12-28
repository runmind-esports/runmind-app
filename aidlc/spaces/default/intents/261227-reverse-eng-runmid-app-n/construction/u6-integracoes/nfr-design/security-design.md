# Desenho de segurança — U6 u6-integracoes

Fontes: `construction/u6-integracoes/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-01, R-02); `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec), endpoints usados e Fluxos 1 a 4; `inception/contract-design/contract-summary.md` (contract-summary), contratos 4, 6 e 8; `inception/domain-design/decisions.md`, ADR-007; `construction/u2-login/nfr-design/security-design.md` (`state`, PKCE, casamento do retorno https, rede segura do `ErrorReporter`); `construction/u1-esqueleto/nfr-design/security-design.md`. Código conferido no `runmind-app-flutter` em 27/dez/2026: `PendingProviderFlow.purpose` (`login | connect`), `ErrorReporter` com lista de permissão.

## Conexão com `state` e PKCE (NFR2.1)

- A U6 usa `StravaAuth.buildUrl` e `GarminAuth.buildUrl` da U2, com `purpose: connect`. Não há segundo código de montagem de URL.
- `state` de 32 bytes de `Random.secure()` nos dois; PKCE S256 com `verifier` de 32 bytes no Garmin; `verifier` só no armazenamento seguro, na chave do fluxo daquele provedor, e apagado em qualquer fim.
- Os testes do `ProviderAuth` reaproveitam os vetores da U2 (RFC 7636).

## Retorno do propósito certo (NFR2.2)

O casamento é o da U2 (host e caminho exatos, fluxo, 5 min, `error`, `state` em tempo constante, `code`), com o propósito conferido no passo 2:

| Retorno chega para | Fluxo pendente do provedor | Resultado |
|---|---|---|
| `connect` | `connect` | aceito; `code` vai para o `IntegrationController` ou para o `ConnectReturnHandler` |
| `connect` | `login` | recusado: nunca faz login com um retorno de conexão |
| `login` | `connect` | recusado: nunca conecta com um retorno de login |
| qualquer | outro provedor ou nenhum | recusado (`noFlow`) |

Testes: os quatro casos da tabela, expirado e `state` diferente.

## Navegador do sistema (NFR2.3)

O mesmo caminho de abertura escolhido no roteiro da U2 (`flutter_web_auth_2` ou navegador externo). Nenhuma `WebView`. Teste que confere o modo passado ao lançador falso.

## Tokens dos provedores ficam no servidor (NFR2.4)

- **O app manda:** `{code}` para `/strava/token`; `{code, codeVerifier, redirectUri}` para `/garmin/token`.
- **O app lê:** só `connected` das respostas de status. O modelo do `IntegrationsApi` é `IntegrationStatusDto { bool connected }` com `json_serializable`; `athleteId`, `garminUserId`, `expiresAt` e `isExpired` não existem no modelo, então não são guardados, mostrados nem registrados. O JSON com chaves a mais é lido sem falhar (contrato, regra de campos novos).
- **Sem `client_secret` no app (R-01):** as URLs de autorização levam só `client_id`, `redirect_uri`, `response_type`, `scope`, `state` e, no Garmin, `code_challenge` e `code_challenge_method`. O segredo do cliente está só no `runmid-api`, que faz a troca. O `client_id` vem do `BuildConfig` da U2. O `scripts/check_secrets.sh` da U1 procura `client_secret` no código; a busca no APK/IPA é da U14.
- **Teste:** a URL montada não tem nenhum parâmetro fora da lista acima.

## Estado por sessão (NFR2.5)

- O `IntegrationStatus` vive só em memória (nada em `shared_preferences` nem no armazenamento seguro).
- Em `Session.changes() == ended`, o mapa é limpo, a busca em curso é descartada e o `ConnectReturnHandler` é descartado junto com a sessão (performance-design.md).
- Teste: conta A conectada ao Strava, `ended`, conta B entra → `isConnected(strava)` busca de novo e não responde da memória.

## Nada sensível nos relatos (NFR2.6)

- A rede segura do `ErrorReporter` estendida na U2 já troca as URLs `https://.../auth/(strava|garmin)/callback` por `[removido]`; ela não distingue `login` de `connect`, então cobre a U6 sem mudança.
- O corpo de `/strava/token` e `/garmin/token` não é registrado pelo logger de depuração.
- Teste: uma conexão com falha em cada etapa, com valores de teste conhecidos de `code`, `state` e `verifier`; procura esses valores nos eventos e nas linhas de log.

## Desconectar só com confirmação (NFR2.7)

O `DELETE` é chamado só dentro do callback do [ Desconectar ] do `ConfirmDialog`. [ Cancelar ] e fechar o diálogo não mudam o estado. Teste de widget.

## Saúde fora da v1 (NFR3.1)

- A aba tem só dois cartões, de uma lista fixa `[strava, garmin]`; não há código de Saúde nem Google Health na U6.
- A U6 não acrescenta permissão nem pacote de Saúde. A limpeza do entitlement HealthKit que já existe no iOS é da U14.
- Teste de widget: nenhum cartão além dos dois.

## Relatório de erro e rollout (NFR8.1, NFR7.1)

- Cada `failed` gera um evento só: `ErrorReporter.integrationFailed(provider, action, errorClass)`, com `action` em `status | connect | disconnect` e `errorClass` em (variante de `ApiError`) | `cancelled` | `expired` | `rejected` | `statusMismatch`. Mensagem fixa ("integration_failed") e os três valores em `tags`.
- **Sucesso de reconexão do Strava e linha de base do Capacitor (R-02):**
  - **numerador e denominador no app novo:** trocas 2xx em `POST /api/v1/strava/token` nos logs de requisição do Cloud Run do `runmid-api`, sobre as tentativas (essas trocas mais os eventos `integration_failed` de `connect` do Strava no Sentry);
  - **linha de base:** a mesma rota é usada pelo app Capacitor, então a taxa de 2xx de `POST /api/v1/strava/token` nos logs de requisição do Cloud Run, nos 14 dias antes do primeiro degrau, é a linha de base. O app de origem é separado pelo `User-Agent` ou pelo `X-RunMind-Version` do pedido [assumption: conferir na fase de Operação se o log de requisição do Cloud Run distingue os dois apps];
  - **quem mede:** o mantenedor, na fase de Operação, antes do primeiro degrau; o número entra no plano de lançamento.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Retorno forjado ligando a conta de outra pessoa | `state` de 32 bytes, fluxo por provedor, propósito `connect`, 5 min | NFR2.1, NFR2.2 |
| `code` do Garmin interceptado | PKCE S256 | NFR2.1 |
| Tokens do provedor no aparelho | modelo só com `connected`; segredo só no servidor | NFR2.4 |
| Estado de uma conta na outra | `IntegrationStatus` só em memória, limpo em `ended` | NFR2.5 |
| Vazamento por log ou Sentry | rede segura da U2; evento com 3 valores fixos | NFR2.6, NFR8.1 |
| Desconexão por engano | `DELETE` só depois da confirmação | NFR2.7 |
| WebView capturando a autorização | só navegador do sistema | NFR2.3 |
