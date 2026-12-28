# Entrega — U6 u6-integracoes

Fontes: `construction/u6-integracoes/nfr-design/security-design.md` (security-design), `performance-design.md` (performance-design) e `logical-components.md` (logical-components); `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u2-login/infrastructure-design/cicd-pipeline.md`; `team.md` (sem CI no app; cobertura de 60%).

Mesmo caminho local da U1 e da U2, sem CI e com envio manual.

## Etapas e gates

| # | Etapa | Gate |
|---|---|---|
| 1 | `make codegen`, `flutter analyze`, `flutter test --coverage`, `./scripts/check_coverage.sh 60` | falha bloqueia |
| 2 | Testes de casamento da U2 rodados de novo com o fluxo por provedor do `ProviderReturns` | falha bloqueia |
| 3 | `./scripts/check_secrets.sh` | falha bloqueia (Build and Test) |
| 4 | Pré-condição: arquivos da U5 no ar e `verified` no sabor testado | sem isso, o passo 5 fica bloqueado |
| 5 | Rodada em aparelho: conectar e desconectar Strava e Garmin, retorno com o app aberto e fechado, migração da chave antiga do fluxo pendente num aparelho com a versão anterior instalada | anotado no checkpoint |
| 6 | Criar a métrica de log `strava_token_requests` no projeto, 14 dias antes do primeiro degrau | `gcloud logging metrics describe` mostra a métrica |
| 7 | Tag, build e envio | na U14 e na Operação |

## Promoção e volta atrás

- **Promoção:** staging em aparelho; produção pela tag; rollout escalonado da Operação.
- **Volta atrás:** pausar o rollout, 426 e correção para frente. A métrica de log pode ser apagada a qualquer momento com `gcloud logging metrics delete strava_token_requests`, sem efeito no serviço.

## Segredos no build

- Nenhum segredo novo. Só os ids públicos da U2, em `env/<sabor>.json`, fora do git.
