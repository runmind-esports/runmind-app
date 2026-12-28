# Decisões de tecnologia — U6 u6-integracoes

Fontes: `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md`; `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `inception/contract-design/contract-summary.md` (contract-summary), contratos 5, 6 e 8; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md` e `construction/u2-login/nfr-requirements/tech-stack-decisions.md`; `team.md` (Code Style e Testing Posture); o `runmind-app-flutter` atual, conferido em 27/dez/2026.

A U6 não acrescenta pacote. Ela usa o que a U1 escolheu e a montagem de URL da U2.

## Plataforma

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.1 | Conectar e desconectar Strava e Garmin funcionam nos mínimos do projeto, iOS 15 e Android 9 (API 28), nas duas plataformas (AC8.1.4). | testes de integração no simulador iOS 15 e no emulador API 28; rodada em aparelho |

## Escolhas

| Assunto | Decisão | Alternativa considerada | Por quê |
|---|---|---|---|
| Estado do cartão | `IntegrationController` como provider Riverpod com família por provedor | um controlador só para os dois | cartões independentes (NFR4.4) e testáveis sem widget |
| `IntegrationStatus` (contrato 8) | provider Riverpod mantido vivo enquanto a sessão existe, com uma busca compartilhada por sessão e `Stream` para `changes()` | cada unidade chamar o status sozinha | uma busca por sessão (NFR9.2) e limpeza junto com a sessão (NFR2.5) |
| Montagem de URL | `StravaAuth.buildUrl` e `GarminAuth.buildUrl` da U2, com propósito `connect` | código próprio da U6 | um lugar só para `state` e PKCE (NFR2.1) |
| Abertura do navegador | o mesmo mecanismo escolhido na U2 (NFR4.7 da U2) | — | o retorno `https` é o mesmo |
| Fluxo pendente | o `ProviderReturns` passa a guardar um fluxo por provedor, em vez de um só | manter um só e bloquear o segundo cartão | a functional-spec permite os dois cartões conectando juntos (NFR4.4) |
| Rede | `ApiClient` da U1, com os 30 s e o `Result<T, ApiError>` | — | contrato 6 |

## Qualidade e convenções

| ID | Decisão | Como verificar |
|---|---|---|
| NFR5.1 | A cobertura de linhas do app continua ≥ 60% com a U6, pelo `scripts/check_coverage.sh` da U1. | saída do script no checkpoint da U6 |
| NFR5.2 | `flutter analyze` sem erros com `very_good_analysis` estrito e `riverpod_lint`. | saída do comando |
| NFR5.3 | A lógica (`IntegrationController`, `IntegrationStatus`, `IntegrationsApi` e o fluxo por provedor do `ProviderReturns`) tem o teste escrito antes da implementação, primeiro falhando e depois passando. Os cartões e a confirmação recebem testes de widget depois. | pares de commit RED → GREEN no histórico |
| NFR6.1 | Todos os textos (estados, botões, confirmação de desconectar) ficam em `app_pt.arb` e `app_en.arb`; os nomes Strava e Garmin entram como parâmetro e não são traduzidos. | teste de widget que abre a aba em EN e procura texto em português |
| NFR10.1 | O estado é dito em texto, além da cor; o botão lê "<ação> <provedor>"; alvos de 48 dp; com fonte em 200%, o cartão cresce na altura e o botão continua visível. | testes de widget com leitor de tela e com fonte em 200% |
