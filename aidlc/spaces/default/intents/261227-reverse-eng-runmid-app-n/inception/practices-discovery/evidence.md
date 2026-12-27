# Evidências — Practices Discovery (reescrita Flutter)

Lead: `aidlc-pipeline-deploy-agent` (rascunho no Step 2, integração no
Step 5). Colaboradores desligados nesta execução: não há contribuições de
quality, developer ou devsecops. Projeto brownfield, escopo `mvp`,
profundidade Standard, Test Strategy Standard. Varredura em 2026-12-27,
commit `e2473df` do `runmid-app` e `5438587` do `runmind-app-flutter`;
integração em 2026-12-27T17:36:39Z, depois da entrevista Q1–Q9 confirmada
("Looks correct").

## Baseline usado

- `aidlc/spaces/default/memory/team.md`: as cinco seções afirmadas no
  trabalho do Portal do Treinador (push direto em `main`; walking skeleton
  "sempre"; `test-after` com UAT manual; dois caminhos de deploy da web;
  ESLint `next/core-web-vitals` sem Prettier).
- `aidlc/spaces/default/memory/project.md`: uma regra `ALWAYS` de walking
  skeleton, escrita para "esta feature" (Portal) e citando só capacidades do
  Portal.
- `aidlc/spaces/default/memory/org.md`: padrões da framework (trunk-based;
  piso de 80% de cobertura e CI antes do merge no escopo `mvp`; deploy em
  staging no merge com produção sob aprovação manual).
- Observação: a promoção **substitui** as cinco seções do `team.md`. Por
  isso o rascunho mantém a prática da web junto com a do Flutter; omitir a
  web apagaria o que já foi afirmado para ela.

## O que foi inspecionado

### Artefatos de reverse engineering (`runmid-app`)

- `aidlc/spaces/default/codekb/runmid-app/code-structure.md`: 27 módulos de
  feature com barrel `index.ts`; Portal e landing marcados como fora do
  escopo Flutter. Base da convenção de organização da web.
- `aidlc/spaces/default/codekb/runmid-app/technology-stack.md`: Next.js 14,
  ESLint 8, registro em GCR/Artifact Registry; **sem Capacitor e sem
  projetos Android/iOS neste repositório** (o app mobile atual é PWA aqui);
  nenhum framework de teste.
- `aidlc/spaces/default/codekb/runmid-app/dependencies.md`: dependências
  entre módulos e a divergência de configuração entre os caminhos de deploy
  (Strava client ID, regiões).
- `aidlc/spaces/default/codekb/runmid-app/code-quality-assessment.md`: zero
  testes; lint como único gate do GitHub Actions; caminho manual sem lint;
  sem staging e sem rollback; implicações para a reescrita (sessão segura,
  deep links, blocos de chat como widgets).
- `aidlc/spaces/default/codekb/runmid-app/architecture.md`: container
  `standalone` no Cloud Run; PWA em vez de nativo — exatamente o que a
  reescrita Flutter resolve.
- `aidlc/spaces/default/codekb/runmid-app/business-overview.md`: este código
  é referência de como o produto funciona hoje, não a especificação (que
  vive em `../runmind-app-flutter/.planning`).

### Repositório `runmid-app` (web)

- `.github/workflows/deploy.yml`: push em `main`, `paths-ignore`,
  `npm run lint`, build Docker, `deploy-cloudrun@v2`. Sem mudança desde o
  baseline.
- `cloudbuild.yaml` e `scripts/deploy.sh`: o conflito de Strava client ID
  (`263776` contra `165299`) **continua presente**.
- `package.json`: scripts `dev`, `build`, `start`, `lint`; nenhum teste.
- Histórico git: ~150 commits do mantenedor desde 01/dez; merges locais de
  worktrees de agente; **PRs #5–#10 no GitHub desde 21/dez**, três delas de
  um segundo colaborador (correções de landing e legal), trazidas com
  `Merge origin/main ... into local main`. Isso desatualiza a frase do
  baseline "uma única PR em todo o histórico".

### Repositório irmão `runmind-app-flutter`

- Git: 178 commits, só `main`, nenhum merge, **nenhum remote**. Histórico de
  18–21/mai/2026 (Fases 0–1) e 26–27/dez/2026 (Fase 1 gap-closure, Fase 2,
  Fase 02.1).
- `.planning/config.json` (GSD): `branching_strategy: none`,
  `use_worktrees: true`, `mode: yolo`, `code_review: true`.
- `codemagic.yaml`: quatro workflows (staging em push para `main`, prod em
  push para `release/*`), todos publicando só em TestFlight Internal / Play
  Internal; gates `version-gate`, `crashlytics-gate`, `flutter analyze`,
  `flutter test --coverage` antes do build; sem limite de cobertura.
- `.codemagic/README.md` e `.planning/ROADMAP.md`: a ativação do Codemagic
  ainda é uma tarefa humana pendente; o pipeline nunca rodou.
- `Makefile`: `run-staging`, `run-prod`, `codegen`, `test`, `analyze`,
  `version-gate`, `crashlytics-gate`; nenhum alvo de formatação.
- `analysis_options.yaml`: `very_good_analysis` com modo estrito e duas
  exceções documentadas.
- `pubspec.yaml`: versão `2.0.0+1000` (acima do Capacitor em produção,
  versionCode 6); Riverpod 3 com codegen, `freezed`, `json_serializable`,
  `go_router`, `sentry_flutter`, `purchases_flutter` (RevenueCat ainda
  presente); dev: `mocktail`, `http_mock_adapter`, `riverpod_lint`.
- `test/`: 62 arquivos `*_test.dart` (core, features, integração, golden,
  walking skeleton) e `version_gate_test.sh`. O `ROADMAP.md` registra 373
  testes verdes.
- Commits `test(...): add failing tests ... (RED)` seguidos de
  `feat(...): ... (GREEN)` na maioria dos planos de domínio/estado; alguns
  planos (ex.: 01-06) fizeram a implementação antes do teste.
- `.planning/ROADMAP.md`: toda verificação em aparelho foi adiada "para uma
  única passada no fim do projeto, por convenção"; Fase 6 define o rollout
  7 dias Internal → 7 dias 20% → 100% com backend congelado (REL-06).
- `CLAUDE.md` do Flutter: "Conventions not yet established"; Codemagic
  escolhido no lugar de GitHub Actions por custo de minutos macOS e
  assinatura embutida (confiança MEDIUM, "o time pode preferir GitHub
  Actions").

### Artefatos de Ideation desta intenção

- `ideation/intent-capture/intent-statement.md`, `ideation/feasibility/feasibility-assessment.md`,
  `ideation/feasibility/constraint-register.md`,
  `ideation/scope-definition/scope-document.md`,
  `ideation/scope-definition/intent-backlog.md`: base das três regras
  `NEVER` candidatas (C-T1, C-T3, C-O2) e da hipótese de cadência do
  rollout.

## Inferências

1. **Branching:** trunk-based com push direto em `main` nos dois
   repositórios; PR é usada na web só para contribuições de terceiros. O
   `codemagic.yaml` do Flutter é a única evidência de `release/*`, e ela é
   planejada, não praticada.
2. **Testes:** as duas bases divergem de verdade. A web é `test-after` sem
   suíte; o Flutter é predominantemente test-first para lógica, com testes
   de widget/integração depois. Daí `Methodology: custom` no rascunho.
3. **Verificação humana:** o baseline (UAT por fase antes de avançar) e o
   Flutter (verificação em aparelho adiada para o fim) estão em conflito
   direto.
4. **Deploy do app:** o desenho existe (Codemagic, sabores, canais
   internos, rollout manual nas lojas), mas não está ativo. Rollback em loja
   não existe; o mecanismo real é pausar o rollout + atualização forçada
   (426) + correção para frente.
5. **Estilo:** o Flutter é bem mais estrito que a web (`very_good_analysis`
   estrito contra `next/core-web-vitals`), sem checagem de formatação.

## Decisões da entrevista

Fonte: `practices-discovery-questions.md` desta pasta, com resumo
consolidado confirmado pela pessoa ("Looks correct"). Cada decisão abaixo
fecha um ponto que o rascunho deixava em aberto.

| # | Tema | Decisão | Onde entrou |
|---|------|---------|-------------|
| Q1 | Hospedagem do repo Flutter | A. GitHub, na mesma organização do `runmid-app` | `team-practices.md` → Way of Working |
| Q2 | Entrada de mudanças e corte de produção | A. Push direto em `main`; produção sai de uma tag de versão | Way of Working (`- **Changes reach main**: by direct push`) |
| Q3 | Build, publicação e aprovação do rollout | C. Build local e envio manual às lojas; Codemagic sai do plano | Deployment |
| Q4 | Ordem dos testes no Flutter | A. Lógica com teste antes, telas com teste depois | Testing Posture (`custom`, Ordering) |
| Q5 | Cobertura mínima do Flutter | B. 60% das linhas (no lugar dos 80% do `mvp`) | Testing Posture |
| Q6 | Verificação em aparelho | B. Uma rodada única antes do envio às lojas | Testing Posture |
| Q7 | Walking skeleton no Flutter | A. Sempre, em cada capacidade do app | Walking Skeleton + `discovered-rules.md` → Mandated |
| Q8 | Restrições rígidas da Ideation | A. As três viram regras permanentes do projeto | `discovered-rules.md` → Forbidden |
| Q9 | Onde os 60% são checados | B. Script local antes de criar a tag e buildar, sem CI | Testing Posture + Deployment |

Leituras feitas na integração:

- **Q3 e quem aprova o rollout:** com build local e envio manual, a
  promoção de cada degrau (Internal → 20% → 100%) é feita pelo próprio
  mantenedor no console das lojas. A cadência e o plano de reversão
  (pausar, 426, corrigir para frente) foram mantidos como descritos na
  evidência; a pessoa não pediu para mudá-los.
- **Q3 e o `codemagic.yaml`:** o arquivo e as chaves RevenueCat
  (`RC_IOS_KEY`/`RC_ANDROID_KEY`) ficam registrados como sobras. Sem CI,
  não há build automático do sabor `staging` a cada push em `main`.
- **Q6 contra o baseline web:** a diferença (UAT por fase na web, rodada
  única em aparelho no Flutter) foi decidida, não é conflito; o
  `team-practices.md` registra as duas por app.
- **Q7 e `project.md`:** a regra `ALWAYS` do Portal já existente não foi
  duplicada; a regra nova cobre só as capacidades do app Flutter.
- **PRs #5–#10 na web:** registradas como fato observado, corrigindo a
  frase antiga "uma única PR em todo o histórico". Nenhuma regra nova de PR
  foi criada; a pessoa reafirmou push direto.
- **Code Style:** a entrevista não tratou de `dart format` nem de
  `very_good_analysis`; o resumo confirmado diz que as práticas já
  afirmadas seguem como estão. O `team-practices.md` descreve o estado
  atual do Flutter (análise estrita, sem checagem de formatação) sem
  acrescentar obrigação nova.

## Incertezas não resolvidas

Nenhum ponto de prática ficou em aberto. Restam incertezas de escopo e de
fato, que não mudam as práticas afirmadas:

- **Reaproveitamento do código Flutter existente:** o `scope-document.md`
  diz que o código já escrito no `runmind-app-flutter` **não é
  reaproveitado** (construção do zero), mas o repositório recebeu commits
  hoje (Fase 02.1). Se a construção do zero for num repositório ou
  diretório novo, as evidências do Flutter acima (RED → GREEN, 373 testes,
  `very_good_analysis`, walking skeleton da Fase 0) descrevem a tentativa
  anterior. As práticas afirmadas valem para o app de qualquer forma; o que
  muda é só o peso dessas evidências. Questão para as stages de escopo.
- **Conteúdo do script local de pré-tag:** Q9 fixa que ele roda os testes e
  checa os 60%. Se ele também roda `flutter analyze`, `make version-gate` e
  `make crashlytics-gate` (que antes estavam no Codemagic) não foi
  perguntado; fica para a Construction definir ao escrever o script.
- **Script ainda não existe:** hoje o `Makefile` tem `test` e `analyze`,
  mas nenhum alvo que cheque a cobertura mínima.
- O Capacitor de produção não está neste repositório (o codekb confirma);
  a origem do versionCode 6 citada no `pubspec.yaml` não foi verificada.
