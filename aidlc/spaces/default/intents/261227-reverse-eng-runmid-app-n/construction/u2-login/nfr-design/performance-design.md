# Desenho de desempenho e de resiliência do login — U2 u2-login

Fontes: `construction/u2-login/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-01, R-02); `construction/u2-login/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 7 e máquina de estados, e `frontend-components.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 1, 4, 6 e 7; `construction/u1-esqueleto/nfr-design/performance-design.md` (tempos limite e cancelamento da U1). Código conferido no `runmind-app-flutter` em 27/dez/2026: `lib/core/provider_returns/provider_returns.dart` (`register`, `open`, `handleLink`, `browserCloseGrace`, um fluxo por vez, `_release` síncrono), `lib/features/login/login_controller.dart`, `lib/core/session/jwt_profile.dart` (`UserProfile.sub`).

## Estado do login (NFR9.1)

`LoginController` (Riverpod, `@riverpod`) tem um estado só para a tela: `ready`, `atProvider(p)`, `exchanging(p)`, `failed(p)`.

- **Um login por vez:** `start(p)` só age em `ready`. Em qualquer outro estado, retorna sem efeito; o segundo toque, no mesmo ou em outro botão, não faz nada.
- **No quadro seguinte:** `start(p)` muda o estado para `atProvider(p)` de forma síncrona, antes de qualquer `await`. O botão tocado mostra o carregamento e os outros ficam desativados (`onPressed: null`) no próximo `build`.
- **Teste:** dois `tap` seguidos no mesmo botão e em botões diferentes → uma chamada a `register`; o `pump()` seguinte já mostra o carregamento.

## Nada de rede antes do provedor (NFR9.2)

| Provedor | Preparado no aparelho | Abre |
|---|---|---|
| Strava | `state` (32 bytes) | URL do Strava |
| Garmin | `state`, `code_verifier`, `code_challenge` (SHA-256 do `crypto`) | URL do Garmin |
| Apple | `nonce` e o SHA-256 dele | folha nativa (`SignInWithApple.getAppleIDCredential`) |

`StravaAuth`, `GarminAuth` e `AppleAuth` recebem o `LoginApi` só para a troca. Os testes de unidade criam as três classes com um `LoginApi` falso que falha se for chamado antes do retorno.

## Depois do retorno (NFR9.3)

- O retorno aceito muda o estado para `exchanging(p)` (L4) e chama a troca na mesma pilha, sem espera.
- Uma chamada só: `POST /auth/strava`, `/auth/garmin` ou `/auth/apple`, com 30 s no total (temporizador do NetworkCore da U1).
- Com 200, `Session.signIn(tokens)`; a guarda de rotas da U1 leva ao chat ou ao onboarding.
- **Meta de observação (R-02):** do retorno aceito à primeira tela depois do login, cada medição da rodada em aparelho fica ≤ 3 s em 4G [assumption]. Não é um p95, porque a rodada tem poucas amostras. Quase todo o tempo é do servidor: se a medição passar de 3 s, quem olha é o backend (`/auth/strava` e `/auth/garmin` no `runmid-api` existente; `/auth/apple` na U3, que tem p95 de 300 ms no servidor). O app não muda por causa dela.

## Fim garantido de cada tentativa (NFR4.1, NFR4.2)

| Saída | Origem | Estado |
|---|---|---|
| Cancelou no navegador ou na folha da Apple | `ReturnCancelled`, `SignInWithAppleAuthorizationException` com `AuthorizationErrorCode.canceled` | `ready`, sem mensagem |
| [ Cancelar ] na L4 | `ProviderReturns.cancel()` e `CancelToken` da troca | `ready` |
| Erro do provedor (`error=` no retorno) | `ReturnFailed` | `failed` |
| Retorno recusado (`state` errado, sem fluxo) | `ReturnRejection` | `failed` |
| 5 min sem retorno | temporizador do `ProviderReturns` | `failed` |
| Troca: 4xx, 5xx, sem rede, 30 s | `ApiError` | `failed` |

- **Sem repetição automática:** o `LoginApi` chama o `ApiClient` sem nenhuma política de repetição. O `NetworkCore` da U1 só repete depois de renovar o token, e as rotas de login não têm sessão, então nunca recebem essa repetição.
- **[ Tentar de novo ]:** volta a `ready`. O próximo toque gera `state`, `verifier` e `nonce` novos; nada da tentativa anterior é reaproveitado.
- **Teste com relógio falso** (`fake_async`): cada linha da tabela leva ao estado certo; um servidor simulado conta 1 chamada por tentativa, inclusive em 503.

## Retorno https e arranque a frio (NFR4.3, NFR4.4, NFR4.5)

- **Uma porta só:** `ProviderReturns.handleLink` passa a aceitar, além do `runmind://oauth/callback` do Google, `https://<WEB_ORIGIN>/auth/strava/callback` e `/auth/garmin/callback`, com o host exato do `BuildConfig`. Para esses dois, ele não grava sessão: entrega `ReturnCode(code)` a quem abriu o fluxo, e a troca é feita pelo `StravaAuth`/`GarminAuth`.
- **Arranque a frio:** o `init()` atual já restaura o fluxo gravado e entrega o `initialLink`. Com o app fechado, ninguém está esperando o `Future` do fluxo. Por isso o `LoginController` também escuta `ProviderReturns.orphanReturns` (um `Stream<(PendingProviderFlow, ReturnCode)>`), que recebe um retorno aceito sem `Completer`, e segue para a troca com o `verifier` do fluxo gravado.
- **Duplicado:** o `_release(flow)` síncrono que a U1 já tem tira o fluxo antes de qualquer `await`. O segundo link igual não acha fluxo (`noFlow`) e é descartado. Teste: dois `handleLink` iguais → 1 chamada a `/auth/strava`.
- **Arquivos da U5 fora do ar:** o retorno abre a página da web e nunca chega ao app. O temporizador de 5 min fecha a tentativa com L6.

## Abertura do navegador (NFR4.7)

| Caminho | Quando | Cancelamento |
|---|---|---|
| `flutter_web_auth_2` com retorno `https` | onde o sistema entrega o retorno `https` à sessão do navegador [assumption: iOS 17.4 ou mais novo; no Android, com o App Link verificado] | o plugin avisa |
| Navegador externo por `url_launcher` (`LaunchMode.externalApplication`), retorno pelo `app_links` | os outros casos, em especial iOS 15 a 17.3 | sem aviso: L4 com [ Cancelar ] e o limite de 5 min |

- **Fatia mínima primeiro:** o roteiro de NFR4.7 é o primeiro passo da U2. Ele testa os dois caminhos no iOS 15, no iOS atual, no Android 9 e no Android atual, só com o Strava, e anota qual caminho vale em cada um no checkpoint da U2. O detalhe de Garmin e Apple só começa depois.
- **Pré-condição (R-01):** o roteiro só passa com os arquivos da U5 publicados no host do sabor testado. No Android, `adb shell pm get-app-links com.br.runmind.app.staging` precisa mostrar `verified` antes de começar. Sem a U5 no ar, o roteiro fica bloqueado, e não falho.
- `browserCloseGrace` da U1 (3 s no Android) continua: ele deixa o link do `app_links` ganhar do "cancelado" que o Custom Tab informa ao voltar.

## Reautenticação (NFR4.6)

- `Reauthenticator` guarda o `Future<bool>` da reautenticação em curso; uma segunda chamada recebe o mesmo `Future`, como a renovação única da U1.
- A folha fecha em qualquer fim: sucesso (`true`), [ Cancelar ] (`false`), conta diferente (`false`) e `Session` encerrada com a folha aberta (`false`, a folha é fechada pelo ouvinte de `changes()`).
- Teste: 3 chamadas simultâneas → 1 folha e o mesmo resultado; `signOut` com a folha aberta → `false` e nenhuma folha na árvore.
