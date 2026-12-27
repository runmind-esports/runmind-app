# Deployment Log — Portal do Treinador (RunMind)

## Decisão de deploy

Confirmada explicitamente pelo usuário (ver `deployment-execution-questions.md`): commitar
apenas os arquivos desta feature (e trabalho correlato já pronto, confirmado pelo usuário) e
dar push para `main` nos dois repositórios, acionando o deploy automático existente para
produção em ambos.

## `runmid-api`

- **Commit**: `64795ad` — `feat(trainer-portal): add classification, group management,
  clinical triage and exceptions queue modules`. Inclui também CRUD de perfis de coaching e
  CRUD de usuários do portal-admin (trabalho não relacionado, já pronto, confirmado pelo
  usuário como podendo ir junto — ver nota abaixo).
- Commitados **apenas** os arquivos de código necessários para compilar (4 pacotes novos +
  `cmd/api/main.go` + os arquivos do CRUD correlato). Excluída toda a sujeira pré-existente no
  working tree sem relação com nenhum dos dois trabalhos (`.agents/`, `.claude/`, `.junie/`,
  `.qwen/`, PDFs, CSV, binários `api`/`main`, `.planning/phases/05-*`/`06-*`,
  `skills-lock.json`) — verificada e restaurada intacta no working tree após o commit (via
  `git stash`/`pop`), nada foi perdido.
- **Push**: `git push origin main` → `2dffb01..64795ad main -> main`.
- **Pipeline**: `.github/workflows/ci.yml` (run 50540708630) — `lint` → `test` → `deploy`,
  todos com sucesso. O job `deploy` builda a imagem Docker, publica em GCR e roda
  `deploy-cloudrun@v2` para o serviço `runmid-api` (região `us-central1`).
- **Achado relevante durante esta etapa**: o `cmd/api/main.go` tinha minhas mudanças
  misturadas, linha a linha, com outro trabalho não commitado (CRUD de perfis/portal-admin).
  Perguntado ao usuário; ele confirmou que esse outro trabalho também está pronto e pode ir
  junto — por isso o commit inclui ambos.

## `runmid-app`

- **Commit**: `89ab97b` — `feat(portal-trainer): add Portal do Treinador dashboard, groups,
  triage and exceptions queue`. Inclui também o CRUD de perfis de coaching no frontend
  (`ProfileFormModal`/`ConfirmModal`/`DeleteProfileModal`/delete de regra em `RuleCard`) —
  contraparte de frontend do CRUD já confirmado pronto no backend, e necessário porque meu
  `ProfileRulesPanel.tsx` (reuso dentro da tela de Grupo, FR1.3) depende do botão de excluir
  regra que esse trabalho adiciona ao `RuleCard`.
- Commitados **apenas** os arquivos desta feature + o CRUD de perfis/regras correlato.
  Excluído todo o resto da sujeira pré-existente sem relação (`onboarding`, exclusão de
  `promo-codes/page.tsx`, `portal-accounts`, grupo de rotas `(admin)`, mudanças em
  `usePortalAuth.ts`/`portalAuthApi.ts` não usadas por esta feature, `.claude/` do framework
  AI-DLC, `.gitignore`, `.planning/STATE.md`, `Product-Definition/`, `aidlc.code-workspace`,
  `.gitattributes`) — nada disso foi tocado, continua no working tree como estava.
- **Push**: `git push origin main` → `f279df4..89ab97b main -> main` (carrega também o commit
  `add2ad0`, o registro do AI-DLC desta mesma intenção, já commitado antes desta etapa).
- **Pipeline**: `.github/workflows/deploy.yml` (run 50541016191) — `Lint` → build da imagem
  Docker (6 build-args, nenhum novo necessário) → push para GCR → `deploy-cloudrun@v2` para o
  serviço `runmind-app` (região `us-central1`). Sucesso em 3m59s.

## Migração de banco de dados

Nenhuma migração separada — `InitSchema()` idempotente de cada pacote novo
(`groupmanagement`, `classification`, `clinicaltriage`) rodou automaticamente no boot do
`runmid-api` após o deploy, criando as tabelas novas e semeando os 12 Grupos fixos. Confirmado
pelo health check abaixo (o processo subiu sem `logger.Fatal()`, que teria derrubado o
container se algum `InitSchema()` falhasse).
