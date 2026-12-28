# Entrega — U2 u2-login

Fontes: `construction/u2-login/nfr-design/security-design.md` (security-design), `performance-design.md` (performance-design), roteiro de NFR4.7, e `logical-components.md` (logical-components); `construction/u2-login/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/cicd-pipeline.md` (etapas locais); `team.md` (sem CI no app; cobertura de 60%).

O caminho é o da U1, sem CI: tudo local, a partir de `main`, envio manual às lojas. A U2 acrescenta configuração e pré-condições.

## Etapas e gates

| # | Etapa | Gate |
|---|---|---|
| 1 | `make codegen`, `flutter analyze`, `flutter test --coverage`, `./scripts/check_coverage.sh 60` (verificação da unidade) | falha bloqueia |
| 2 | `env/staging.json` e `env/prod.json` com `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID`, `WEB_ORIGIN`; `env/*.example.json` com valores de exemplo | o app falha no arranque nomeando a chave que faltar |
| 3 | `./scripts/check_secrets.sh` (procura `client_secret`) | falha bloqueia (Build and Test) |
| 4 | Apple Developer: Sign in with Apple e Associated Domains nos dois App IDs; perfis regenerados | build assinado com os dois entitlements |
| 5 | Pré-condição: arquivos da U5 no ar no host do sabor; `adb shell pm get-app-links` = `verified` | sem isso, o passo 6 fica bloqueado, não falho |
| 6 | Roteiro de NFR4.7 (fatia mínima, só Strava): iOS 15, iOS atual, Android 9, Android atual; caminho escolhido anotado no checkpoint | antes do detalhe de Garmin e Apple |
| 7 | Rodada em aparelho do login nos 4 provedores, com a U3 em produção | medições anotadas |
| 8 | Tag `vX.Y.Z+N`, build e envio | na U14 e na Operação |

## Promoção e volta atrás

- **Promoção:** staging testado em aparelho; produção sai da tag; rollout escalonado da Operação.
- **Volta atrás:** app de loja não volta de versão: pausar o rollout, forçar atualização pelo 426 e corrigir para frente (`team.md`). Um defeito só de configuração (client ID errado) também exige versão nova, porque a configuração vai no binário.

## Segredos no build

- Nenhum segredo novo: `STRAVA_CLIENT_ID` e `GARMIN_CLIENT_ID` são públicos; `WEB_ORIGIN` é uma URL.
- `env/<sabor>.json` só na máquina do mantenedor, fora do git (`.gitignore` já cobre `/env/*.json`).
- O client ID de produção do Strava só é escrito depois que o mantenedor decidir entre 263776 e 165299 (open item do contrato 4).
