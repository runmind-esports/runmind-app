# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main
- **Changes reach main**: by direct push
- **Web (`runmid-app`):** seguimos indo direto para `main`, sem processo
  formal de PR, inclusive no Portal do Treinador, que lida com dados de
  saúde/LGPD. Não queremos formalizar revisão por PR agora, nem por feature
  nem para o projeto inteiro. Branches de worktree de agente/tarefa são de
  curta duração e mescladas localmente em `main`; não existe
  `develop`/`staging`/`release/*`.
- **Web, fato observado:** desde 21/dez/2026 o GitHub tem PRs numeradas
  (#5 a #10), várias abertas por um segundo colaborador com correções de
  landing e legal. Elas entram no nosso `main` local com
  `Merge origin/main ... into local main`, e o nosso próprio trabalho
  continua indo por push direto. Isso substitui a observação anterior de
  "uma única PR em todo o histórico", que deixou de ser verdadeira; não muda
  a forma como o mantenedor trabalha.
- **Flutter (`runmind-app-flutter`):** o repositório vai para o GitHub, na
  mesma organização do `runmid-app` (hoje ele só existe localmente, sem
  remote). Mudanças entram por push direto em `main`, um único branch, sem
  `release/*`.
- **Flutter:** a versão de produção sai de uma tag de versão criada em
  `main`. Não usamos branches de release; os gatilhos em `release/*` do
  `codemagic.yaml` não fazem parte do nosso fluxo.
- Os registros do AI-DLC ficam no `runmid-app`, em `main`.

## Walking Skeleton

- **Sempre.** Toda capacidade nova começa por uma fatia mínima que funciona
  de ponta a ponta antes de receber o detalhe.
- **Web / Portal do Treinador:** vale para cada capacidade do Portal
  (classificação automática, prescrição em grupo, triagem clínica, fila de
  exceções). A forma no repositório web são as fases numeradas:
  `docs(phase-N): create plan` → implementação incremental →
  `docs(phase-N): add phase verification report` →
  `test(phase-N): persist human verification items as UAT`. Cada fase é uma
  fatia vertical entregável, verificada e documentada antes da próxima.
- **Flutter:** vale para cada capacidade do app (Strava, Saúde, Garmin,
  compras, Meu Grupo, WhatsApp e as que vierem), não só para o primeiro
  pedaço da reescrita. O app já começou assim: a Fase 0 entregou um walking
  skeleton explícito (`WalkingSkeletonHome`, `0556db7`;
  `test/walking_skeleton/home_smoke_test.dart`), e a fatia auth + chat
  (Fases 1 e 2) prova os contratos críticos antes das integrações.

## Testing Posture

- **Methodology**: custom
- **Ordering**: no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.
- **Methodology evidence**: `custom` porque as duas bases seguem cadências
  diferentes. Web: zero arquivos `*.test.*`/`*.spec.*`, nenhum framework de
  teste, nenhum script `test` no `package.json` (confirmado em
  `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` e
  `aidlc/spaces/default/codekb/runmid-app/code-quality-assessment.md`).
  Flutter: 62 arquivos `*_test.dart` (unit, widget, golden, integração) e
  cerca de 373 testes verdes; pares de commit
  `test(...): add failing tests ... (RED)` → `feat(...): ... (GREEN)` na
  maioria dos planos de domínio/estado (ex.: `b98903f` → `05c7d44`);
  `mocktail` + `http_mock_adapter`.
- **Web:** nenhuma suíte automatizada nova; a revisão manual e o UAT por
  fase seguem como gate principal.
- **Flutter — cobertura:** mínimo de 60% das linhas. Este é o piso do time
  para o app e substitui o padrão de 80% do escopo `mvp`.
- **Flutter — onde a cobertura é checada:** um script local roda os testes
  e checa os 60% antes de criar a tag de versão e buildar. Não há CI para o
  app; a tag só é criada com o script verde.
- **Flutter — verificação em aparelho:** uma rodada única em aparelho de
  verdade antes do envio às lojas. Isso é diferente, de propósito, do UAT
  por fase da web: no app, as fases avançam com a suíte automatizada verde,
  e a verificação humana em aparelho acontece uma vez, antes da publicação.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- **Web (`runmid-app`): dois caminhos de deploy legítimos e intencionais**,
  usados conforme a situação; os dois continuam existindo.
  1. `.github/workflows/deploy.yml` (GitHub Actions): dispara em `push` para
     `main` (exceto mudanças só em `.planning/**`, `*.md`, `.claude/**`);
     roda `npm run lint` como gate; builda a imagem Docker com 6 build-args;
     publica no GCR; deploy com `deploy-cloudrun@v2`. Ativo (secret
     `GCP_SA_KEY` configurado).
  2. `cloudbuild.yaml` + `scripts/deploy.sh prod`: build Docker local, push e
     deploy manual, sem lint, com 4-5 build-args (`67a66b4`, 12/dez/2026,
     passou a buildar a imagem localmente para deploys repetidos mais
     rápidos).
  - Sem staging/homologação: os dois caminhos fazem deploy direto no serviço
    de produção `runmind-app` no Cloud Run (`us-central1`).
  - Rollback: nenhum procedimento documentado em nenhum dos dois caminhos.
  - Containerização: Dockerfile multi-stage (`node:20-alpine`),
    `output: 'standalone'`, usuário não-root `nextjs`, porta 8080;
    `.env.production` é a fonte dos `NEXT_PUBLIC_*`.
  - **Discrepância sinalizada (bug vivo, não uma prática):**
    `cloudbuild.yaml` usa `NEXT_PUBLIC_STRAVA_CLIENT_ID=263776` e
    `scripts/deploy.sh` usa `PROD_STRAVA_CLIENT_ID="165299"`. Os dois
    caminhos discordam sobre o client ID Strava de produção e isso precisa
    ser corrigido à parte.
- **Flutter (`runmind-app-flutter`): build local e envio manual às lojas.**
  O mantenedor builda na própria máquina a partir da tag de versão (depois
  do script local de testes e cobertura) e envia o binário para
  TestFlight/App Store Connect e Google Play Console.
  - O Codemagic sai do plano. O `codemagic.yaml` (quatro workflows, gatilhos
    em `main` e `release/*`) e as chaves `RC_IOS_KEY`/`RC_ANDROID_KEY` do
    RevenueCat que ele injeta são sobras, não fazem parte do fluxo; o
    RevenueCat é substituído por compras nativas validadas no `runmid-api`.
  - Dois flavors: `dev` (`com.br.runmind.app.dev`) e `prod`
    (`com.br.runmind.app`). Não existe staging: os dois usam os serviços de
    produção (`runmid-api` e `chat-agent`) e o domínio `runmind.com.br`
    (retorno de OAuth e App Link). O serviço `cara-cracha` não existe mais; a
    renovação do token fica no `runmid-api` (`/api/v1/auth/refresh`).
    (Corrigido em 28/dez/2026; antes dizia `staging`/`com.br.runmind.app.staging`.)
    O número de build precisa ficar acima do app Capacitor em produção
    (`make version-gate`).
  - **Rollout:** promoção manual no console de cada loja, feita pelo
    mantenedor: 7 dias em Internal → 7 dias em 20% → 100%, olhando
    crash-free, sucesso de login e de reconexão Strava em cada degrau, com o
    backend congelado durante a janela.
  - **Rollback:** app de loja não volta para a versão anterior. O caminho é
    pausar o rollout escalonado, forçar a atualização via HTTP 426 +
    `X-RunMind-Version` (já implementado) e corrigir para frente com uma
    nova versão.

## Code Style

- **Web:** mantido como está. Sem formatter (sem `.prettierrc*`); ESLint 8
  com `extends: "next/core-web-vitals"` apenas, sem regras customizadas.
  `npm run lint` é gate só no GitHub Actions (`deploy.yml`); o caminho
  manual pula lint de propósito. Convenção de feature-module com barrel
  `index.ts`, bem seguida nos módulos existentes (ver
  `aidlc/spaces/default/codekb/runmid-app/code-structure.md`).
- **Flutter:** `analysis_options.yaml` com `very_good_analysis` estrito
  (`strict-casts`, `strict-inference`, `strict-raw-types`), duas exceções
  (`public_member_api_docs`, `lines_longer_than_80_chars`) e
  `riverpod_lint`; arquivos gerados (`*.g.dart`, `*.freezed.dart`, l10n)
  ficam fora da análise. `flutter analyze` roda localmente pelo `Makefile`.
- **Flutter:** geração de código com `freezed`, `json_serializable` e
  `riverpod_generator`; i18n com `gen-l10n` e ARB (`l10n.yaml`), PT-BR como
  modelo e EN como fallback.
- **Flutter:** commits no formato
  `tipo(fase-plano): descrição (IDs de requisito)`, por exemplo
  `feat(02.1-03): add Routes.events flat GoRoute (EVT-01)`.
- **Flutter:** sem checagem obrigatória de `dart format`; seguimos como
  está.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
