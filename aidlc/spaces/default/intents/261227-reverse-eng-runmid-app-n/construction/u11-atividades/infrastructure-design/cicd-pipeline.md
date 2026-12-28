# Entrega — U11 u11-atividades

Fontes: `construction/u11-atividades/nfr-design/security-design.md` (security-design), `performance-design.md` (performance-design) e `logical-components.md` (logical-components); `construction/u11-atividades/nfr-requirements/tech-stack-decisions.md` (NFR1.2, NFR5.4, NFR5.5); `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `team.md` (Way of Working, Testing Posture e Deployment); o `Makefile` do `runmind-app-flutter`, conferido em 27/dez/2026.

O app não tem CI. A U11 usa o caminho local criado na U1; não cria etapa nova nem deploy de backend.

## Etapas locais

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` | sim |
| 2 | Verificação da unidade | `make check` (analyze, testes com cobertura, piso de 60%) | sim |
| 3 | Teste dos 10 × 401 da U1 e os dois códigos do `providerNotConnected` | dentro de `make check` (`api_client_test.dart`) | sim |
| 4 | Sem dependência que suba o mínimo | diff do `pubspec.yaml` revisado; `minSdk = 28` e iOS 15.0 iguais (NFR1.2) | sim |
| 5 | Segredos no código | `make secrets` (Build and Test) | sim |
| 6 | Medição do Histórico com 500 itens | DevTools, modo profile, no checkpoint da U11 | registra o número |

- **Ordem dos testes:** lógica com teste antes, começando falhando (`TrainingStats`, `ActivitiesRepository`, `StravaDetailClient`, `providerNotConnected`); telas com teste de widget depois (`team.md`).
- **Busca no binário** do token e de `client_secret`: na U14 (`scan_binary.sh`).

## Promoção e volta atrás

- **Backend:** nenhum deploy; os endpoints já estão no ar.
- **Promoção:** junto com o app, pelo caminho da U14 (Internal 7 dias → 20% 7 dias → 100%).
- **Volta atrás:** pausar o rollout, forçar atualização pelo 426 e corrigir para frente (`team.md`, Deployment). Um problema só no detalhe não pede 426: a tela já degrada para "Detalhes indisponíveis agora".

## Segredos no build

- Nenhum segredo novo. O token curto do Strava só existe em memória, em tempo de execução; não há chave nova em `env/*.json`.
