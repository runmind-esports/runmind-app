# Decisões de tecnologia — U2 u2-login

Fontes: `construction/u2-login/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md`; `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `inception/contract-design/contract-summary.md` (contract-summary), contratos 1, 4, 5 e 7; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md`, cujas escolhas valem para todas as unidades de tela; `team.md` (Code Style e Testing Posture); o `pubspec.yaml` do `runmind-app-flutter`, conferido em 27/dez/2026 (`app_links`, `dio`, `flutter_riverpod`, `flutter_secure_storage`, `flutter_web_auth_2`, `go_router`, `sentry_flutter`, sem pacote de SHA-256 nem de Sign in with Apple).

A U2 segue as escolhas da U1. Ela acrescenta dois pacotes e estende dois blocos da U1.

## Plataforma

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.1 | Os quatro logins funcionam nos mínimos do projeto: iOS 15 e Android 9 (API 28). O Sign in with Apple pede iOS 13, abaixo do mínimo. | testes de integração no simulador iOS 15 e no emulador API 28; rodada em aparelho |

## Bibliotecas novas

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Sign in with Apple | `sign_in_with_apple` | canal de plataforma próprio com `ASAuthorizationController` | entrega `identityToken`, `authorizationCode` e nomes, aceita o `nonce` já com hash e separa o cancelamento do erro (Fluxo 4). O canal próprio é código nativo a mais para manter |
| SHA-256 | `crypto` (pacote do time do Dart) | `cryptography`; código próprio | `code_challenge` do PKCE e hash do `nonce` (NFR2.2, NFR2.3). `cryptography` é maior do que o necessário |
| Aleatório | `Random.secure()` de `dart:math` | — | já está no SDK; fonte segura do sistema |

## Blocos da U1 que a U2 estende

| Bloco | O que muda | Por quê |
|---|---|---|
| `PendingProviderFlow` | ganha `state` e `pkceVerifier`, opcionais, gravados só no armazenamento seguro | hoje guarda só provedor, propósito e datas (contrato 6 prevê `state?` e `pkceVerifier?`) |
| `ProviderReturns.handleLink` | aceita também `https://<WEB_ORIGIN>/auth/strava/callback` e `/auth/garmin/callback` | hoje aceita só o `runmind://` do Google |
| `ErrorReporter` | a rede segura passa a trocar a consulta das URLs de callback `https` | hoje troca JWT, sequências longas e `runmind://` (NFR2.5) |
| `BuildConfig` | ganha `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID` e `WEB_ORIGIN`, obrigatórios | configuração por sabor (functional-spec) |

## Abertura do navegador para Strava e Garmin

| Decisão | Alternativa considerada | Por quê |
|---|---|---|
| `flutter_web_auth_2`, como no Google, onde ele entrega um retorno `https`; senão, navegador externo por `url_launcher` com o retorno recebido pelo `app_links` [assumption] | só navegador externo em toda versão | a escolha final sai do roteiro de NFR4.7, o primeiro passo da U2. O `flutter_web_auth_2` devolve o cancelamento (R9 da U1); o navegador externo depende do 5 min para notar o abandono |

## Qualidade e convenções

| ID | Decisão | Como verificar |
|---|---|---|
| NFR5.1 | A cobertura de linhas do app continua ≥ 60% com a U2, pelo `scripts/check_coverage.sh` da U1. | saída do script no checkpoint da U2 |
| NFR5.2 | `flutter analyze` sem erros com `very_good_analysis` estrito e `riverpod_lint`. | saída do comando |
| NFR5.3 | A lógica (`StravaAuth`, `GarminAuth`, `AppleAuth`, `LoginController`, `Reauthenticator`, `SignOutAction` e as extensões de `ProviderReturns`) tem o teste escrito antes da implementação, primeiro falhando e depois passando. As telas (L1, L4, L6, `ReauthSheet`, confirmação de Sair) recebem testes de widget depois. | pares de commit RED → GREEN no histórico |
| NFR6.1 | Todos os textos novos (botões, L4, L6, reautenticação, Sair) ficam em `app_pt.arb` e `app_en.arb`. O nome do provedor entra como parâmetro e não é traduzido. | teste de widget que abre L1, L4, L6 e a folha em EN e procura texto em português |
| NFR10.1 | Cada botão lê "Entrar com <provedor>"; a L4 anuncia o estado e a L6 o erro; alvos de 48 dp; com fonte em 200%, o texto dos botões quebra em duas linhas sem cortar; o L1 claro mantém contraste de 4,5:1; o botão da Apple segue a diretriz da Apple, em preto. | testes de widget com leitor de tela e com fonte em 200% |
