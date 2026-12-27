# Deployment Execution — Perguntas (Portal do Treinador)

## Contexto verificado antes de perguntar

- **`runmid-app`**: branch `main` local está 1 commit à frente de `origin/main` (o commit de
  registro do AI-DLC, `add2ad0`). O código da feature (módulo `portal-trainer`, navegação,
  etc.) está no working tree, **não commitado ainda**.
- **`runmid-api`**: branch `main` local está em sincronia com `origin/main`. O código da
  feature (4 pacotes novos + `cmd/api/main.go` modificado) está no working tree, **não
  commitado ainda**.
- **Em ambos os repos**, `git status` mostra uma quantidade grande de arquivos modificados/
  não rastreados que **não pertencem a esta feature** e já existiam antes desta sessão (ex.:
  edições em `onboarding`, exclusão de `promo-codes/page.tsx`, e em `runmid-api`: `.agents/`,
  `.junie/`, `.qwen/`, PDFs, CSVs, mudanças em `coaching`/`portal`/`training`). Qualquer commit
  feito agora deve conter **apenas** os arquivos desta feature, nunca um `git add -A`.
- **`git push` para `main`, em ambos os repos, aciona deploy automático para produção**:
  - `runmid-app`: `.github/workflows/deploy.yml` builda a imagem Docker e faz deploy no Cloud
    Run (`runmind-app`) em cada push para `main`.
  - `runmid-api`: `.github/workflows/ci.yml` (job `deploy`, condicionado a `lint`+`test`
    passarem) builda e faz deploy no Cloud Run (`runmid-api`) em cada push para `main`.
  - **Não há ambiente de staging em nenhum dos dois** (confirmado em team.md — Deployment).
    Pushar para `main` é pushar direto para produção.
- **Não há runbook de rollback documentado** em nenhum dos dois caminhos (team.md —
  Deployment).

## 1. Checagens pré-deploy estão passando?

Sim — confirmado independentemente na etapa de Build and Test: `go build`/`go vet`/
`go test ./...` (backend) e `tsc`/`lint`/`build` (frontend) todos verdes, ver
`construction/build-and-test/test-results.md`.

## 2. Migração de banco de dados necessária e testada?

Sim, mas não é uma migração separada: os 3 novos pacotes com persistência
(`groupmanagement`, `classification`, `clinicaltriage`) seguem o padrão já estabelecido no
repositório — cada um chama seu próprio `InitSchema()` (CREATE TABLE IF NOT EXISTS + seed
idempotente) a partir de `cmd/api/main.go` na inicialização do processo, exatamente como todo
módulo existente (`coaching`, `strava`, `user`, etc.) já faz. Nenhuma migração manual, nenhum
`ALTER`/`DROP` em tabela existente. `exceptionsqueue` não tem tabela própria (agregador puro).
Será exercitada automaticamente no primeiro boot do `runmid-api` após o deploy.

## 3. Serviços dependentes disponíveis e saudáveis?

Sim — nenhuma dependência nova de serviço externo. O frontend usa o `portalApiClient` já
configurado (mesma URL do `runmid-api` em produção); o backend usa o mesmo Postgres (Neon) já
em uso pelos outros módulos.

## 4. Janela de deploy

Sem restrição de janela definida para este intent. O usuário confirmou explicitamente:
commitar apenas os arquivos desta feature (nos dois repos, sem tocar na sujeira pré-existente
não relacionada) e dar push para `main` agora, o que aciona o deploy automático para produção
em ambos os serviços.

[Answer]: Commitar e pushar agora

