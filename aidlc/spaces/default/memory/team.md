# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main
- **Changes reach main**: by direct push
- Continuamos indo direto pra `main` como de costume — sem processo formal
  de PR, nem para esta feature (Portal do Treinador), apesar de ela lidar com
  dados de saúde/LGPD. O time confirmou explicitamente que não quer
  formalizar revisão por PR agora, nem só para esta feature nem para o
  projeto inteiro.
- Confirma o padrão já observado em evidência: uma única PR mergeada em todo
  o histórico (`cd8f28b`, 18/jun/2026); todo o resto é commit direto em
  `main` ou merge local de branches de worktree de agente/tarefa de curta
  duração, sem branch `develop`/`staging`/`release/*`.

## Walking Skeleton

- **Afirmado: sempre.** Cada capacidade nova desta feature — classificação
  automática, prescrição em grupo, triagem clínica, fila de exceções —
  começa por uma fatia mínima fim-a-fim (walking skeleton) antes de entrar
  em detalhe. Esta é uma prática afirmada do time, não uma hipótese.
- A forma que essa prática já assume neste repositório é o padrão de fases
  numeradas observado em evidência: `docs(phase-N): create plan` →
  implementação incremental → `docs(phase-N): add phase verification
  report` → `test(phase-N): persist human verification items as UAT`. Cada
  fase corresponde a uma fatia vertical entregável, verificada e documentada
  antes de seguir para a próxima.

## Testing Posture

- **Methodology**: test-after
- **Ordering**: a revisão manual e UAT (user acceptance testing) continuam
  sendo o gate principal para esta feature — sem introdução de suíte
  automatizada nova; cada fase é verificada manualmente antes de avançar,
  e os itens de verificação humana são registrados como UAT ao final da
  fase, não antes.
- **Methodology evidence**: zero arquivos `*.test.*`/`*.spec.*` em todo o
  repositório; nenhum framework de teste (Jest/Vitest/Playwright/Cypress/
  Testing Library) no `package.json` ou em config na raiz; nenhum script de
  teste em `package.json` (`scripts` só tem `dev`, `build`, `lint`, `start`).
  Confirmado também em `aidlc/spaces/default/codekb/runmid-app/
  technology-stack.md` e `code-quality-assessment.md` ("Nenhum teste
  automatizado existe no repositório"). O `ci.yml` do backend sibling
  (`runmid-api`, não escaneado aqui) roda testes Go, mas **não** bloqueia
  merge — consistente com a postura observada no frontend.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- **Dois caminhos de deploy legítimos e intencionais, usados dependendo da
  situação** — o time confirmou que ambos devem continuar existindo:
  1. `.github/workflows/deploy.yml` — GitHub Actions, dispara
     automaticamente em `push` para `main` (exceto mudanças só em
     `.planning/**`, `*.md`, `.claude/**`); roda `npm run lint` como gate
     antes do build; builda imagem Docker com 6 build-args; publica em GCR;
     deploy via action oficial `deploy-cloudrun@v2`. Está ativo (secret
     `GCP_SA_KEY` configurado) e segue em uso.
  2. `cloudbuild.yaml` + `scripts/deploy.sh prod` — build/push/deploy manual
     local, sem etapa de lint, com 4-5 build-args. Alterado recentemente
     (`67a66b4`, 12/dez/2026) para buildar a imagem Docker localmente em vez
     de via Cloud Build, para deploys repetidos mais rápidos.
  - Isto **corrige** a prática anteriormente registrada em memória do time
    ("no auto-deploy anywhere") — o conflito entre evidência e memória foi
    resolvido pelo humano: os dois caminhos são reais e intencionais, não um
    vestígio e um ativo.
  - **Discrepância sinalizada (bug vivo, não uma decisão de prática)**:
    `cloudbuild.yaml` usa `NEXT_PUBLIC_STRAVA_CLIENT_ID=263776`; `scripts/
    deploy.sh` usa `PROD_STRAVA_CLIENT_ID="165299"` — os dois caminhos de
    deploy discordam entre si sobre qual client ID Strava é o de produção.
    Precisa ser corrigido independentemente desta stage (ver Issues/Concerns
    no resumo de entrega).
  - Nenhum ambiente de staging/homologação em nenhum dos dois caminhos —
    ambos fazem deploy direto ao serviço `runmind-app` de produção no Cloud
    Run (`us-central1`).
  - Rollback: nenhum procedimento de rollback documentado em nenhum dos dois
    caminhos (nem tag de versão anterior, nem comando de rollback no
    script).
  - Containerização: Dockerfile multi-stage (`node:20-alpine` builder +
    runner), `output: 'standalone'`, usuário não-root (`nextjs`), porta
    8080. `.env.production` é a fonte de verdade para `NEXT_PUBLIC_*`, não
    `ARG`/`ENV`.

## Code Style

- **Afirmado como está, sem mudança.** Formatter: nenhum configurado (sem
  `.prettierrc*`). Linter: ESLint 8 com `extends: "next/core-web-vitals"`
  apenas, sem regras customizadas.
- `npm run lint` é gate obrigatório **apenas** no pipeline GitHub Actions
  (`deploy.yml`); o caminho manual (`cloudbuild.yaml`/`scripts/deploy.sh`)
  pula lint inteiramente. O time confirmou que isso é intencional e não
  deve mudar: sem Prettier, sem lint adicional no caminho manual.
- Convenções de nomenclatura e organização por feature-module (barrel
  `index.ts`) já documentadas no CLAUDE.md e confirmadas pelo CodeKB como
  bem seguidas nos 17 módulos existentes — nenhuma evidência de desvio.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
