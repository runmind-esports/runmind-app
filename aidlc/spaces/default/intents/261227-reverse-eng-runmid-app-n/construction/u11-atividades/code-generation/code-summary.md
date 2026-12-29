# Resumo do código — U11 u11-atividades (ADIADA)

Em 28/dez/2026 o usuário despriorizou a U11: a área Treino (Dashboard, Semana, Histórico e detalhe de atividade do Strava) não entra no app Flutter nesta entrega. O plano de 23 etapas tinha chegado às Etapas 1 a 4 quando foi interrompido. Esta rodada só desfez o código parcial que ficou, seguindo o plano de 3 etapas.

Repositório: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`. Backend, `ios/`, `android/`, `env/` e `pubspec.yaml` não foram tocados. O trabalho sem commit das outras unidades (u2, u6, u9, u10, u12) ficou como estava. Sem commit.

## O que foi desfeito

- Apagadas as pastas `lib/features/training/` (data, domain, presentation, `training_providers.dart` e o `.g.dart`) e `test/features/training/` (fixtures).
- Apagados `test/integration/u11_training_test.dart` e `test/core/observability/error_reporter_strava_test.dart`. Antes de apagar, conferi que este último era da U11: importa `features/training/fixtures` e testa o host do Strava ("ErrorReporter and the Strava host (U11)"). O arquivo `test/app/training_route_test.dart` não existia.
- `lib/app/route_screens.dart`: saíram os imports de `TrainingScreen` e `ActivityDetailScreen` e as entradas `AppRoute.training` e `AppRoute.trainingActivity`. As duas rotas voltam a abrir "Em breve". `AppRoute` em `lib/core/routing/app_routes.dart` e o menu ficaram como estavam.
- `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`: saíram as chaves `training*` e os metadados `@training*`. Nada fora da feature apagada usava essas chaves. Depois disso rodei `make codegen` (`gen-l10n` e `build_runner`).
- `test/app/`: não precisou de mudança. `test/app/app_shell_test.dart` já esperava "Em breve" na rota Treino (`comingSoon.backToChat`), e passou assim.

## O que ficou e por quê

- `ApiError.providerNotConnected` em `lib/core/network/api_error.dart`, com a regra em `lib/core/network/api_client.dart`: `STRAVA_NOT_CONNECTED` e `STRAVA_TOKEN_EXPIRED` (401 ou 404) viram essa variante sem renovar o token e sem encerrar a sessão. É uma variante genérica do core, já testada, e o `runmid-api` já responde `STRAVA_NOT_CONNECTED` a outras chamadas.
- O braço da variante nos `switch` exaustivos: `ErrorReporter` (tag `failure.variant`) e, tratado como `invalid`, `consumption_controller.dart`, `events_controller.dart`, `integration_error_class.dart`, `sign_in_outcome.dart` e `triage_controller.dart`. `plan_controller.dart`, `validate_promo_code.dart` e `verify_purchase.dart` usam um caso genérico e não precisaram de braço próprio.
- Os testes da variante em `test/core/network/api_client_test.dart` (grupo `providerNotConnected`).

Quando a área Treino voltar ao app, ela parte do plano de 23 etapas que já foi aprovado. As Etapas 1 e 2 desse plano (o core) já estão prontas.

## Verificação

- `make codegen`: ok.
- `flutter analyze`: nenhum aviso.
- `flutter test --coverage`: 625 testes, todos passaram.
- `./scripts/check_coverage.sh 60`: 90,20% das linhas (4032 de 4470), piso atendido.
- `grep -rn "features/training" lib test`: nada encontrado.

## Rastreio

FR7.1 a FR7.3, AC7.1.1 a AC7.1.3 e os NFR da U11 (NFR9.1 a NFR9.5, NFR4.1 a NFR4.4, NFR2.7 a NFR2.10, NFR8.2) estão como `Deferred` em `traceability.json`. Em NFR4.4 e NFR2.9 o registro diz que a parte do core já está feita e testada.
