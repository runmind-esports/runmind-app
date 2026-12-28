# Desenho de desempenho e de resiliência das integrações — U6 u6-integracoes

Fontes: `construction/u6-integracoes/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-03); `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 4, máquina de estados e casos de borda, e `frontend-components.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 8; `construction/u2-login/nfr-design/performance-design.md` (retorno https e `orphanReturns`); `construction/u1-esqueleto/nfr-design/performance-design.md` (tempos limite). Código conferido no `runmind-app-flutter` em 27/dez/2026: `ProviderReturns` com um fluxo só (`_flow`, `_expiry`, `_completer`), `register` que cancela o fluxo anterior e `SecureStore.readPendingFlow`/`writePendingFlow` com uma chave só.

## Abrir a aba (NFR9.1)

- `IntegrationsTab` desenha os dois `IntegrationCard` com esqueleto no primeiro quadro, sem esperar nada.
- Os dois controladores (`IntegrationController(strava)` e `(garmin)`, família do Riverpod) leem o `IntegrationStatus`, que dispara `GET /strava/status` e `GET /garmin/status` juntos (`Future.wait`, cada um com o próprio `Result`, para um não esperar o erro do outro).
- **Meta por medição (R-03):** na rodada em aparelho, cada abertura medida mostra os dois estados em ≤ 2 s em 4G [assumption]. É uma meta de referência por amostra, não um p95. Se uma medição passar, quem olha é o `runmid-api` (as duas rotas de status já existem).

## Uma busca por sessão (NFR9.2)

`IntegrationStatus` (`@Riverpod(keepAlive: true)`), contrato 8:

```
estado: Map<Provider, bool?>, Future? buscaEmCurso, int sessaoDaBusca
isConnected(p) / anyConnected():
  se há valor confirmado -> responde da memória
  senão: espera buscaEmCurso (abre uma se não houver) e responde
refresh(p): busca só o status de p (usado depois de conectar e desconectar)
Session.changes() == ended -> limpa o mapa, descarta a busca em curso, sessaoDaBusca++
```

- **Mesma busca:** U7, U8, U11 e a aba que chegam antes da resposta esperam o mesmo `Future`. Teste: 5 chamadas simultâneas → 1 chamada por provedor no `ApiClient` simulado.
- **Busca de uma sessão velha:** se a resposta chega depois de `ended`, `sessaoDaBusca` já mudou e o resultado é descartado sem gravar.
- **Falha na busca:** o mapa fica sem valor para aquele provedor; a próxima chamada tenta de novo. Não há repetição automática.
- **`changes()`:** `StreamController.broadcast`; emite só quando um valor confirmado muda.

## Resposta ao toque (NFR9.3)

`connect()` e `disconnect()` mudam o estado para `busy(...)` de forma síncrona, antes do primeiro `await`. Em `busy`, um novo toque retorna sem efeito. Teste de widget com dois toques e um `pump()`.

## Fim garantido de cada ação (NFR4.1, NFR4.2)

| Ação | Limite | Fim de erro |
|---|---|---|
| Status | 30 s (`ApiClient`) | `failed(status)` |
| Conectar, no provedor | 5 min (fluxo pendente) | `failed(connect)` |
| Conectar, troca do código | 30 s contados a partir do retorno aceito | `failed(connect)` |
| Conectar, releitura do status | 30 s | `failed(connect)` |
| Desconectar (`DELETE`) e releitura | 30 s cada | `failed(disconnect)` |

- **"Tentar de novo" repete a última ação:** o estado `failed(lastAction)` guarda qual foi. `connect` começa de novo com `state` e `verifier` novos (o fluxo anterior já foi apagado); `disconnect` repete o `DELETE`; `status` chama `refresh(p)`.
- **Nada repete sozinho:** o `IntegrationsApi` não tem política de repetição.
- **Teste com `fake_async`:** cada linha da tabela; servidor simulado contando 1 chamada por toque.

## O servidor decide (NFR4.3)

Depois do 200 da troca ou do 2xx do `DELETE`, o controlador chama `IntegrationStatus.refresh(p)` e só vai para `connected`/`disconnected` se o valor confirmar. Troca 200 com `connected: false` → `failed(connect)` com classe `statusMismatch`.

## Cartões independentes: um fluxo pendente por provedor (NFR4.4)

Mudança no `ProviderReturns` da U1:

| Hoje | Com a U6 |
|---|---|
| `_flow`, `_expiry`, `_completer` únicos | `Map<ProviderKind, _Slot>`, cada um com fluxo, temporizador e `Completer` |
| `register(p, purpose)` encerra qualquer fluxo anterior | encerra só o fluxo anterior **do mesmo provedor** |
| uma chave no armazenamento seguro | uma chave por provedor (`runmind_pending_flow_<provider>`) |
| `cancel()` | `cancel(provider)` |

- **Migração da chave:** no `init()`, se existir a chave única antiga, o fluxo dela é movido para a chave do provedor e a antiga é apagada.
- **Login não é afetado:** o login só acontece sem sessão e a conexão só com sessão; um fluxo `login` e um `connect` do mesmo provedor não convivem. O `LoginController` continua com um login por vez.
- **Teste:** Strava em `failed` e Garmin em `busy` ao mesmo tempo; o retorno do Garmin conclui só o Garmin; expirar o Strava não toca o Garmin.

## Retorno com o app fechado (NFR4.5)

Com o app fechado, a aba não existe para receber o retorno. Um `ConnectReturnHandler` (provider `keepAlive`, criado junto com a sessão) escuta `ProviderReturns.orphanReturns` (da U2) para fluxos `connect`, faz a troca e chama `IntegrationStatus.refresh(p)`. Se a aba abrir depois, o cartão já mostra o resultado confirmado. Teste de integração com o fluxo gravado antes do arranque e o link inicial.

## Arquivos da U5 fora do ar (NFR4.6)

O retorno abre a página da web e não chega ao app. O temporizador de 5 min do fluxo daquele provedor leva o cartão a `failed(connect)` com classe `expired`.
