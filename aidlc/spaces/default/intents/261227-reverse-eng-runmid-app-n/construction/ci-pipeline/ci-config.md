# Configuração de CI — RunMind (app Flutter, `runmid-api`, web)

Este documento registra como o código chega a produção nos três repositórios
desta intent, depois das respostas de `ci-pipeline-questions.md` (Q1 A, Q2 A,
Q3 A, Q4 B com 165299, Q5 A). Nada foi commitado, enviado nem implantado nesta
etapa: as mudanças estão na árvore de trabalho de cada repositório, esperando
o seu commit.

## Visão geral

| Repositório | Ferramenta | Gatilho | Gates antes do deploy | Destino |
|---|---|---|---|---|
| `runmind-app-flutter` | `Makefile` + scripts locais (sem CI, `team.md`) | `make release-build TAG=vX.Y.Z+N` na máquina do mantenedor | `make release-check` (codegen, analyze, testes com piso de 60%, segredos, version-gate, crashlytics-gate, testes dos scripts), tag no `HEAD` de `main` limpo | AAB/IPA em `~/runmind-releases/<tag>/`; envio manual às lojas |
| `runmid-api` | GitHub Actions (`.github/workflows/ci.yml`) | push em `main` (e PR, sem deploy) | `go vet`, `go build`, `go test -race ./...` com Postgres, piso de 80% em `appleauth` e `storepurchase` | Cloud Run `runmid-api` (`us-central1`) |
| `runmid-app` (web) | GitHub Actions (`.github/workflows/deploy.yml`) e manual (`cloudbuild.yaml` / `scripts/deploy.sh prod`) | push em `main` / mantenedor | `npm run lint` (só no Actions); smoke `/.well-known` depois do deploy (só no Actions) | Cloud Run `runmind-app` (`us-central1`) |

Branches: push direto em `main` nos três, sem `develop`/`release/*`
(`team.md`, Way of Working). Registro de imagens: `gcr.io/runmind-483617/*`
no Actions e `us-central1-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy`
no `cloudbuild.yaml` (os dois já existiam e não mudaram). Nada fora do Google
Cloud (`project.md`, Forbidden).

## 1. App Flutter — gate da versão (Q1, resposta A)

Arquivos alterados em `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`:

- `Makefile`: o alvo `release-build` agora roda `$(MAKE) release-check`
  antes do `scripts/release_build.sh` e para se ele falhar. O
  `release-check` ganhou `sh scripts/test_release_build.sh` entre os testes
  dos scripts.
- `scripts/release_build.sh`: depois de validar a tag e o `pubspec.yaml`,
  recusa (exit 1) quando o branch atual não é `main`, quando a tag não aponta
  para o `HEAD` ou quando `git status --porcelain` não está vazio. Vale
  também em `--dry-run`. Arquivos ignorados pelo `.gitignore`, como
  `env/prod.json`, não sujam a árvore.
- `scripts/test_release_build.sh`: o repositório temporário agora nasce em
  `main`, com `.gitignore` para `env/*.json`, e ganhou três casos: árvore
  suja, branch diferente de `main` e tag atrás do `HEAD`. Resultado: 9 `ok`,
  0 falhas.
- `store/release-checklist.md`: as etapas 7 e 8 descrevem o novo gate. A
  etapa 11 diz que o upload de símbolos ao Sentry é a única saída de rede do
  `release-build`. A seção "Congelamento do backend" ganhou os passos
  "Abrir janela" e "Fechar janela" (Q5).

Fluxo resultante:

```text
main limpo -> git tag vX.Y.Z+N (no HEAD) -> make release-build TAG=vX.Y.Z+N
  -> make release-check (para se falhar)
  -> release_build.sh: tag existe, forma vX.Y.Z+N, igual ao pubspec,
     branch main, tag == HEAD, árvore limpa, env/prod.json, variáveis de assinatura
  -> worktree da tag -> AAB + IPA -> scan_binary -> badging -> símbolos Sentry
  -> envio manual (Play Console / App Store Connect)
```

Consequência prática: um `make codegen` que gera arquivo diferente do
commitado deixa a árvore suja, e o script recusa a tag. Isso é intencional,
porque o binário tem de sair exatamente do que foi testado.

## 2. `runmid-api` — Postgres e piso de cobertura no CI (Q2, resposta A)

Arquivo alterado: `/Users/douglas.mesquita/Documents/runmid/runmid-api/.github/workflows/ci.yml`
(nenhum código Go mudou).

- O job `test` ganhou o serviço `postgres:16-alpine` (usuário, senha e banco
  `postgres`, com health check `pg_isready`) e a variável de job
  `TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres?sslmode=disable`.
  Os 12 testes que eram pulados (u3 `appleauth`, u4 `storepurchase`,
  inclusive a posse concorrente com `-race`, e o repositório Apple em
  `internal/shared/adapters`) passam a rodar antes do deploy. Cada teste
  cria e apaga o próprio schema. Os testes leem só `TEST_DATABASE_URL`, nunca
  `DATABASE_URL`, então não alcançam o Neon. O banco do CI é descartável e a
  senha fixa só existe dentro do runner.
- Um passo novo, "Coverage floor (appleauth, storepurchase >= 80%)", roda
  `go test -count=1 -coverprofile` em `./internal/appleauth/...` e em
  `./internal/storepurchase/...`, lê o `total:` de `go tool cover -func` e
  falha com `::error::` se algum ficar abaixo de 80%.
- O teste de carga da Apple (`//go:build load`) continua fora do CI e do
  `go test ./...`.
- O job `deploy` continua dependendo de `lint` e `test`, então qualquer falha
  nos testes de Postgres ou no piso bloqueia o deploy.

Conferência local do passo de cobertura, sem banco: `internal/appleauth:
89.4%` e `internal/storepurchase: 80.8%`, exit 0. No CI, com Postgres, o
número da u4 só pode subir, porque os testes que hoje são pulados passam a
contar.

## 3. Web — variáveis do `/.well-known` e smoke (Q3, resposta A)

As rotas da u5 (`src/app/well-known/*`, servidas em `/.well-known/*` por
rewrite) leem `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD` e `ANDROID_CERT_SHA256_DEV` em
tempo de execução. Os dois flavors (`prod` e `dev`) usam o mesmo host
`runmind.com.br`; não existe staging (correção de 28/dez/2026).
Elas são configuradas **uma vez** no serviço. Os dois caminhos de deploy
mantêm as variáveis que o serviço já tem: o `deploy-cloudrun` sem
`env_vars` e o `gcloud run deploy` sem `--set-env-vars`.

Comando para você rodar uma vez, com os valores reais no lugar dos
marcadores. Os valores são identificadores públicos, mas não ficam no git:

```bash
gcloud run services update runmind-app \
  --project runmind-483617 \
  --region us-central1 \
  --update-env-vars APPLE_TEAM_ID=<TEAM_ID_10_CARACTERES>,ANDROID_CERT_SHA256_PROD=<AA:BB:...:FF>
```

- `APPLE_TEAM_ID`: 10 caracteres `[A-Z0-9]`.
- `ANDROID_CERT_SHA256_PROD`: SHA-256 do certificado de assinatura do Play
  App Signing, em 32 pares hexadecimais separados por `:`. Para a rotação de
  chave, aceita uma lista separada por vírgula. Nesse caso, use
  `--update-env-vars` com outro delimitador (`^@^APPLE_TEAM_ID=...@ANDROID_CERT_SHA256_PROD=a,b`)
  ou um arquivo `--env-vars-file`.
- `ANDROID_CERT_SHA256_DEV` (opcional): SHA-256 da chave que assina o flavor
  `dev` (`com.br.runmind.app.dev`). Para o build de debug local, é a fingerprint
  de `~/.android/debug.keystore`. Sem ela, só o prod é publicado, e o link do
  `dev` precisa ser autorizado à mão no aparelho.
- Lembrete do ambiente: `gcloud` aqui precisa de `CLOUDSDK_PYTHON=python3.14`.

Arquivo alterado: `/Users/douglas.mesquita/Documents/runmid/runmid-app/.github/workflows/deploy.yml`.
Depois do passo "Deploy to Cloud Run" vem "Smoke /.well-known (200 + JSON)",
que faz GET em `https://runmind.com.br/.well-known/apple-app-site-association`
e `https://runmind.com.br/.well-known/assetlinks.json`. Ele exige status 200,
`Content-Type` com `application/json` e um corpo que `JSON.parse` aceite.
São até 5 tentativas com 10 s entre elas, e o job falha com `::error::` se
qualquer um dos dois não passar.

- O host é o público (`runmind.com.br`) porque o `*.run.app` responde 404 de
  propósito: só o `Host` decide o sabor, conforme `hosts.ts`.
- **Ordem importa:** rode o `gcloud run services update` antes do próximo
  push em `main` do `runmid-app`. Sem as variáveis, o smoke falha **depois**
  do deploy. A revisão nova fica no ar, mas o job fica vermelho.
- O caminho manual (`cloudbuild.yaml` / `scripts/deploy.sh prod`) não tem o
  smoke. Depois de um deploy manual, rode `bash scripts/uat-well-known.sh
  https://runmind.com.br` (itens 8 e 9 do UAT da u5).
- Com cache na frente do domínio (`Cache-Control: public, max-age=3600`), um
  404 antigo pode ficar até 1 h em cache. As respostas 404 saem com
  `no-store`, o que reduz esse risco.

## 4. Web — client ID do Strava (Q4, resposta B: 165299)

- `/Users/douglas.mesquita/Documents/runmid/runmid-app/cloudbuild.yaml`:
  `NEXT_PUBLIC_STRAVA_CLIENT_ID` passou de `263776` para `165299`.
- `scripts/deploy.sh` já usava `PROD_STRAVA_CLIENT_ID="165299"` e não mudou.
- `.github/workflows/deploy.yml` lê `vars.NEXT_PUBLIC_STRAVA_CLIENT_ID` do
  GitHub. **Pendência sua:** confira que a variável do repositório vale
  `165299` (Settings → Secrets and variables → Actions → Variables). Nesta
  etapa, nenhuma variável nem segredo do GitHub foi lido ou alterado.
- Conferência no app: o client ID de produção do backend (`runmid-api`) e o
  do Flutter também precisam ser 165299 (etapa 14 do `release-checklist.md`).
- Com isso, a discrepância que o `team.md` registrava como bug vivo fica
  resolvida nos arquivos. Atualizar o `team.md` é com você.

## 5. Congelamento do backend no rollout (Q5, resposta A)

Nenhum arquivo de CI mudou. O `ci.yml` do `runmid-api` e o do `chat-agent`
continuam fazendo deploy a cada push em `main`. A regra do `project.md`
(Forbidden) passa a ser aplicada pelos passos "Abrir janela" e "Fechar
janela" de `store/release-checklist.md`, com a tabela de revisões do Cloud
Run de `runmid-api`, `cara-cracha`, `chat-agent` e `backoffice`.

## 6. Volta atrás (rollback)

| Caminho | Como voltar |
|---|---|
| `runmid-api` (Actions) | `gcloud run services update-traffic runmid-api --region us-central1 --to-revisions <revisão-anterior>=100`; a imagem `:<sha>` anterior continua no GCR |
| Web (Actions ou manual) | o mesmo `update-traffic` em `runmind-app`. Se o smoke do `/.well-known` falhar, a primeira correção é rodar o `gcloud run services update` da seção 3, não voltar a revisão |
| Variáveis do `/.well-known` | `gcloud run services update runmind-app --region us-central1 --remove-env-vars APPLE_TEAM_ID,ANDROID_CERT_SHA256_PROD` (as rotas voltam a 404, que é o estado seguro) |
| App nas lojas | não volta: pausar o rollout, forçar a atualização (HTTP 426) e corrigir para frente (`team.md`, Deployment; `release-checklist.md`, "Volta atrás"). O 426 ainda não é emitido por nenhum serviço (item aberto do checklist) |
| Mudanças desta etapa | ainda sem commit; para descartar, use `git restore` nos arquivos listados acima, em cada repositório |

## 7. Verificações feitas nesta etapa

| Comando | Resultado |
|---|---|
| `sh scripts/test_release_build.sh` (Flutter) | 9 `ok`, `all cases passed` |
| `make -n release-build TAG=v2.0.0+1000 DRY_RUN=1` | `release-check` aparece antes do `release_build.sh` |
| YAML de `deploy.yml`, `cloudbuild.yaml` e `ci.yml`, validado com `ruby -ryaml` (`YAML.safe_load`; o PyYAML não está instalado nesta máquina) | os três válidos |
| Passo de cobertura do `ci.yml` rodado localmente, sem banco | 89,4% / 80,8%, exit 0 |
| `npm run lint` (web) | exit 0, só os avisos antigos de `no-img-element` |

## Sources

- `ci-pipeline-questions.md` (respostas Q1 a Q5).
- `construction/build-and-test/test-results.md` (comandos F1 a F11, G1 a G9,
  W1 a W3b) e `construction/build-and-test/build-and-test-summary.md`.
- `construction/*/code-generation/code-summary.md` das unidades u3, u4, u5 e
  u14.
- `aidlc/spaces/default/memory/team.md` (Way of Working, Testing Posture,
  Deployment) e `project.md` (Forbidden).
