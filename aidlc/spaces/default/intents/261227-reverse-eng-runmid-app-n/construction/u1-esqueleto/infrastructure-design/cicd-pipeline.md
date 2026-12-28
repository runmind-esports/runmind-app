# Entrega — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/nfr-design/security-design.md` (security-design), segredos; `performance-design.md` (performance-design); `logical-components.md` (logical-components); `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec), seção 12; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `team.md` (Way of Working, Testing Posture e Deployment).

O app não tem CI (`team.md`): a entrega é local, a partir de `main`, e o envio às lojas é manual. A U1 cria os scripts que esse caminho usa.

## Etapas locais

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` | sim |
| 2 | Análise | `flutter analyze` | sim |
| 3 | Testes com cobertura | `flutter test --coverage` | sim |
| 4 | Piso de cobertura | `./scripts/check_coverage.sh 60` | sim |
| 5 | Segredos no código | `./scripts/check_secrets.sh` | sim (Build and Test) |
| 6 | Número de build | `make version-gate` | sim |
| 7 | Tag de versão | `git tag vX.Y.Z+N` em `main`, só com 1–6 verdes | — |
| 8 | Build de release | `flutter build ipa/appbundle --flavor <sabor> --dart-define-from-file=env/<sabor>.json` | — |
| 9 | Envio | TestFlight e Google Play Console, à mão | — |

- **Verificação de cada unidade:** as etapas 2 a 4, pelo comando aprovado no Delivery Planning.
- **Etapa 5:** roda no Build and Test, não em cada unidade.
- **Etapas 8 e 9:** acontecem na U14 e na Operação, não na U1.

## Promoção e volta atrás

- **Promoção:** staging é testado em aparelho; produção sai da tag. O rollout escalonado (Internal → 20% → 100%) é da Operação.
- **Volta atrás:** app de loja não volta de versão. O caminho é pausar o rollout, forçar atualização pelo 426 (M1, R14/R15) e corrigir para frente (`team.md`, Deployment).

## Segredos no build

- `env/staging.json` e `env/prod.json` ficam só na máquina do mantenedor; o `.gitignore` os cobre; só os `env/*.example.json` vão para o git.
- O DSN do Sentry e as URLs entram por `--dart-define-from-file`; não há `client_secret` em nenhum deles.
- Chaves de assinatura (keystore do Android, certificados da Apple) ficam fora do repositório.
