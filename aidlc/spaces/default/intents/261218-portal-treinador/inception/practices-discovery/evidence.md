# Evidências Inspecionadas — Practices Discovery (Portal do Treinador)

> Registro do que foi lido/executado nesta passada e o que foi inferido de
> cada item, com o que ficou incerto marcado explicitamente para a
> entrevista humana resolver.

## Git — comandos executados (somente leitura)

1. `git branch -a` + `git rev-parse --abbrev-ref HEAD` + `git remote show
   origin` (HEAD branch) + `git remote -v` + `git rev-parse HEAD`
   - **Inferido**: branch padrão/integração é `main` (confirmado tanto
     localmente quanto no `HEAD branch` do remoto `origin`). Remoto é
     `git@github.com:runmind-esports/runmind-app.git`. Branches locais extras
     (`02-01-hero-section`, `feat/phase-20-fixed-cards-and-favicon`,
     `worktree-agent-a0eff53e`, `worktree-agent-ae95ca9a`) e remotas
     (`chore/env-prod-cnames`, `feat/phase-20-fixed-cards-and-favicon`,
     `feat/phase-20-pro-plans-restructure`, `feat/strava-primary-login`) —
     todas branches de feature/tarefa de curta duração, nenhuma branch
     permanente tipo `develop`/`staging`/`release/*`.
   - **Incerto**: as branches `worktree-agent-*` ainda não mergeadas —
     trabalho em andamento ou abandonado? Não investigado (fora do escopo de
     leitura read-only desta stage).

2. `git log --oneline -40`, `git log --merges --oneline -20`, `git log
   --graph --oneline -30`
   - **Inferido**: fluxo predominante é commit direto em `main` (trunk-based),
     com merges ocasionais de branches curtas de worktree de agente (geradas
     pelo próprio AI-DLC/GSD: `Merge branch 'worktree-agent-...'`, `chore:
     merge quick task worktree (...)`). Uma única PR real no histórico
     completo (`cd8f28b`, mesclada em 18/jun/2026). Convenção de commit é
     Conventional Commits com escopo por módulo ou slug de fase/intent.
   - **Incerto**: se o time quer formalizar PR-based review para esta
     feature (`portal-coaching`/trainer) dado que historicamente é quase
     sempre push direto — perguntar explicitamente, já que `org.md` do
     AI-DLC assume PR como padrão quando nenhum arquivo diz o contrário.

3. `git tag -l`
   - **Inferido**: nenhuma tag existe — sem versionamento semântico de
     release, consistente com deploy contínuo direto ao Cloud Run sem
     staging.

4. `git log --since="30 days ago" --format="%ad" --date=short | sort | uniq
   -c` + `git log --format="%an" | sort | uniq -c`
   - **Inferido**: cadência de commit muito alta e constante (ex.: 23
     commits em 2026-12-16), projeto de autor único (`Douglas Alipio`, 352
     commits; `Douglas`, 4 commits — mesma pessoa, nome de autor Git
     inconsistente entre máquinas/configs).

5. `git log --oneline -10 -- .github/workflows/deploy.yml` / `-- cloudbuild
   .yaml` / `-- scripts/deploy.sh` + `git log --oneline --all | grep -i
   deploy`
   - **Inferido**: `deploy.yml` (GitHub Actions) foi criado em maio/2026
     (`0ec5582`) e não é tocado desde então (último ajuste `9780239`,
     02/mai/2026). `scripts/deploy.sh` foi modificado bem recentemente
     (`67a66b4`, 12/dez/2026) para passar a buildar a imagem Docker
     localmente em vez de via Cloud Build, "for faster repeat deploys" —
     sinal forte de que o caminho de deploy realmente usado no dia-a-dia
     recente é o script manual, não o workflow do GitHub Actions.
   - **Incerto — ponto central para a entrevista**: o workflow `deploy.yml`
     está habilitado (secret `GCP_SA_KEY` configurado no repo GitHub) e
     ainda dispara em todo push a `main`, ou está vestigial/desabilitado na
     prática? Isso determina se há auto-deploy real coexistindo com o
     processo manual, o que contradiz a prática de memória do time
     ("no auto-deploy anywhere", `project_ci_pipeline`). Esse ponto também
     já havia sido levantado por reverse-engineering em
     `code-quality-assessment.md` ("Dois pipelines de deploy coexistentes e
     divergentes") — confirmado de forma independente aqui.

## CI/Deploy config lida

- `.github/workflows/deploy.yml` — trigger `push` em `main` (exceto
  `.planning/**`, `*.md`, `.claude/**`); steps: checkout → setup node 20 →
  `npm ci` → `npm run lint` → auth GCP → build Docker (6 build-args) → push
  GCR → deploy Cloud Run via `deploy-cloudrun@v2`.
- `cloudbuild.yaml` — build/push/deploy via Cloud Build, 4-5 build-args
  (`NEXT_PUBLIC_STRAVA_CLIENT_ID=263776`), sem etapa de lint.
- `scripts/deploy.sh` — modos `local` (mata processo na porta 3000, roda
  `npm run dev`) e `prod` (build Docker local com `--platform linux/amd64`,
  push para Artifact Registry, `gcloud run deploy --allow-unauthenticated`).
  Usa `PROD_STRAVA_CLIENT_ID="165299"` — **diferente** do valor em
  `cloudbuild.yaml` (`263776`). Nenhuma etapa de lint ou teste antes do
  build.
- `Dockerfile` — multi-stage (`node:20-alpine` builder + runner),
  `output: standalone`, usuário não-root `nextjs`, porta 8080. Comentário
  extenso explica por que `.env.production` (não `ARG`/`ENV`) é a fonte de
  verdade para `NEXT_PUBLIC_*` em builds via `gcloud run deploy --source=.`.

## Config de código lida

- `.eslintrc.json` — uma linha, `extends: "next/core-web-vitals"`, sem regra
  customizada.
- Nenhum `.prettierrc*` encontrado — sem formatter configurado.
- `package.json` → `scripts`: apenas `dev`, `build`, `lint`, `start`. Sem
  script de teste. `devDependencies`/`dependencies` não incluem nenhum
  framework de teste (Jest/Vitest/Playwright/Cypress/Testing Library).
- `find src -iname "*.test.*" -o -iname "*.spec.*"` → nenhum resultado.
- `tsconfig.json` → `strict: true` confirmado.

## CodeKB lido (reverse-engineering já publicado)

- `code-quality-assessment.md` — já documenta de forma independente: (1)
  zero testes automatizados; (2) lint só roda no pipeline GitHub Actions,
  não no manual; (3) dois pipelines de deploy divergentes com inconsistência
  de client ID Strava e de build-args; (4) nenhum ambiente de staging; (5)
  débitos técnicos relacionados (CLAUDE.md desatualizado, duplicação de
  helpers, nomenclatura inconsistente `promoCode` vs `portal-promo-codes`).
  Esta leitura **confirma e é consistente** com as evidências git/CI
  levantadas independentemente nesta stage.
- `technology-stack.md` — confirma stack (Next 14.2.21/React 18/TS 5
  strict), confirma ausência de framework de teste, confirma os dois
  pipelines de deploy paralelos.
- `architecture.md`, `business-overview.md`, `code-structure.md`,
  `dependencies.md` — lidos para contexto geral de convenções
  (feature-module + barrel `index.ts`, 17 módulos); nenhum achado adicional
  além do já capturado em `team-practices.md` (Code Style).

## Pontos que a entrevista precisava resolver (resumo original)

1. **Deploy ativo vs. vestigial**: `deploy.yml` (GitHub Actions, auto-deploy
   em push a `main`) está realmente ativo hoje, ou o processo manual
   (`scripts/deploy.sh`) é o único caminho em uso? Isso define a seção
   `## Deployment` final de `team.md`.
2. **Inconsistência de Strava Client ID** entre `cloudbuild.yaml` (`263776`)
   e `scripts/deploy.sh` (`165299`) — qual é o valor correto de produção?
   (Fora do escopo desta stage corrigir, mas vale sinalizar para o time.)
3. **Branching formal**: formalizar PR-based review para esta feature, dado
   que o histórico é quase todo push direto a `main`?
4. **Testing Posture**: introduzir piso de cobertura/testes automatizados a
   partir desta feature (`portal-coaching` seria o primeiro módulo com
   testes, segundo o CodeKB), e com qual metodologia?
5. **Walking Skeleton / fases numeradas**: o padrão observado de
   `docs(phase-N): create plan` → implementação → `verification report` →
   `UAT` é uma prática afirmada que deve virar regra do time, ou é
   artefato de um workflow anterior que não necessariamente se repete aqui?

## Entrevista resolvida (2026-12-19)

Todos os 5 pontos em aberto foram respondidos pelo humano em
`practices-discovery-questions.md`. Resumo das decisões (detalhe completo em
`team-practices.md` e `discovered-rules.md`):

1. **Way of Working (Q1 → A)**: manter push direto em `main` como normal —
   sem PR formal, nem só para esta feature nem para o projeto inteiro,
   apesar dos dados de saúde/LGPD envolvidos.
2. **Walking Skeleton (Q2 → A)**: afirmado como prática do time, "sempre" —
   cada capacidade nova desta feature começa por uma fatia mínima fim-a-fim.
   Sobe a `discovered-rules.md` → `## Mandated` por ser um "sempre" sem
   exceção por tamanho.
3. **Deployment (Q3 → B)**: **conflito resolvido.** A hipótese do rascunho
   era de que só um dos dois caminhos (GitHub Actions `deploy.yml` vs.
   script manual) seria "o real", e que o outro seria vestigial/deveria ser
   desativado — essa hipótese estava **errada**. O humano confirmou que o
   workflow `deploy.yml` está ativo e deve continuar, e que o caminho
   manual (`scripts/deploy.sh`) também é usado, dependendo da situação —
   ambos são reais e intencionais. Isso também corrige a prática
   previamente registrada em memória do time (`project_ci_pipeline`:
   "no auto-deploy anywhere"), que ficava desatualizada frente ao
   `deploy.yml` ativo.
4. **Testing Posture (Q4 → A)**: test-after sem mudança — mantém revisão
   manual/UAT como gate, sem suíte automatizada nova para esta feature.
5. **Code Style (Q5 → A)**: manter como está — só ESLint
   (`next/core-web-vitals`), só gated no CI do GitHub Actions; sem
   Prettier, sem lint adicional no caminho de deploy manual.

**Achado que permanece aberto independentemente da entrevista**: a
discrepância de `NEXT_PUBLIC_STRAVA_CLIENT_ID` entre `cloudbuild.yaml`
(`263776`) e `scripts/deploy.sh` (`165299`) não foi perguntada como decisão
de prática — é um bug de configuração real, sinalizado em
`team-practices.md` → `## Deployment` como item de ação para o time
corrigir, não uma questão de practices-discovery.
