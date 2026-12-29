# Perguntas do CI Pipeline

Já está decidido e não volta a ser perguntado: o Flutter não tem CI (script local de testes e cobertura de 60% antes da tag, build local e envio manual às lojas); o Codemagic saiu (o `codemagic.yaml` já foi removido no commit `b008188`); a web tem dois caminhos de deploy (`deploy.yml` com lint como gate, e `cloudbuild.yaml`/`scripts/deploy.sh prod` manual); o `runmid-api` faz deploy no push para `main` (`ci.yml`: `go vet`, `go build`, `go test -race`); push direto em `main`; nada fora do Google Cloud; backend congelado durante o rollout escalonado.

Para responder aqui, escreva a letra depois de `[Answer]:` e avise no chat quando terminar.

## Question 1

O `make release-check` do Flutter já roda `codegen`, `analyze`, os testes com o piso de 60%, `secrets`, `version-gate`, `crashlytics-gate` e os testes dos scripts. Mas hoje nada impede criar a tag ou rodar `make release-build TAG=...` sem ele ter passado: o `scripts/release_build.sh` não chama o `release-check`. Como garantir que "a tag só é criada com o script verde"?

- A. `make release-build` roda o `release-check` antes e para se ele falhar. O `scripts/release_build.sh` também recusa uma tag que não aponta para o `HEAD` de `main` com a árvore limpa. (Recomendada: o gate fica no único caminho que gera o binário, sem depender de hook local.)
- B. Um alvo novo `make release-tag VERSION=...` roda o `release-check` e só então cria a tag anotada. O `release-build` continua como está.
- C. A e B juntos: a tag nasce do `release-tag`, e o `release-build` confere de novo antes de gerar o binário.
- D. Um hook `pre-push` local que roda o `release-check` quando o push leva uma tag `v*`.
- X. Other (please specify)

[Answer]: A

## Question 2

No CI atual do `runmid-api`, os 12 testes de Postgres (incluindo os da u3 `internal/appleauth` e da u4 `internal/storepurchase`, como a posse concorrente com `-race`) são pulados, porque não existe `TEST_DATABASE_URL`. Também não há checagem de cobertura: os 80% da u3 (hoje 89,4%) e da u4 (hoje 80,8%) só foram medidos localmente. A mudança seria só no `.github/workflows/ci.yml`, sem tocar no código do backend.

- A. Adicionar um serviço `postgres` no job `test` com `TEST_DATABASE_URL`, para os testes de integração rodarem no CI antes do deploy, e um passo que falha se `internal/appleauth` ou `internal/storepurchase` ficarem abaixo de 80%. (Recomendada: as duas unidades novas do backend passam a ter gate antes do deploy automático.)
- B. Só o serviço `postgres`, sem o piso de cobertura no CI.
- C. Só o piso de cobertura, e os testes de Postgres continuam locais.
- D. Não mexer no `ci.yml`. Os testes de Postgres e a cobertura ficam como passo manual no checklist antes do envio às lojas.
- X. Other (please specify)

[Answer]: A

## Question 3

O `.env.example` diz que `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD`, `ANDROID_CERT_SHA256_STAGING` e `WELL_KNOWN_STAGING` (u5, `/.well-known`) são variáveis de runtime do serviço `runmind-app` no Cloud Run. Nenhum dos dois caminhos de deploy da web as declara, e sem elas os arquivos respondem 404. Como elas chegam ao serviço, e o deploy confere os arquivos?

- A. Configuradas uma vez no serviço com `gcloud run services update --update-env-vars`, já que os dois caminhos mantêm as variáveis existentes. O `deploy.yml` ganha um smoke pós-deploy que falha se `/.well-known/apple-app-site-association` ou `/.well-known/assetlinks.json` não responderem 200 com JSON. (Recomendada: os dois caminhos continuam funcionando sem duplicar valores, e o smoke pega a regressão.)
- B. Declaradas nos dois caminhos: em `env_vars` do `deploy-cloudrun` (valores em `vars` do GitHub) e em `--set-env-vars` no `scripts/deploy.sh`/`cloudbuild.yaml`. Também com o smoke pós-deploy.
- C. Configuradas uma vez no serviço, sem smoke no pipeline. A checagem fica só nos itens 8 e 9 do UAT da u5, depois do deploy.
- X. Other (please specify)

[Answer]: A

## Question 4

O client ID do Strava de produção diverge: o `cloudbuild.yaml` usa `NEXT_PUBLIC_STRAVA_CLIENT_ID=263776`, o `scripts/deploy.sh` usa `PROD_STRAVA_CLIENT_ID="165299"` e o `deploy.yml` lê `vars.NEXT_PUBLIC_STRAVA_CLIENT_ID` do GitHub. O `team.md` registra isso como bug a corrigir à parte. O que esta etapa faz?

- A. Só registra a divergência em `ci-config.md` como pendência, com o passo de conferência, e não mexe nos arquivos. A correção fica para uma tarefa própria da web, depois de você confirmar o ID certo. (Recomendada: a correção não depende desta intent e o ID certo só você confirma.)
- B. Corrige agora, com o ID que você informar na resposta, e os três caminhos passam a ler o mesmo valor.
- C. Corrige agora e acrescenta um passo no `deploy.yml` que falha se o `cloudbuild.yaml` ou o `scripts/deploy.sh` tiverem um ID diferente da variável do GitHub.
- X. Other (please specify)

[Answer]: B — 165299

## Question 5

O backend fica congelado durante a janela de rollout escalonado (Internal → 20% → 100%, cerca de 14 dias), mas o `ci.yml` do `runmid-api` faz deploy em todo push para `main`, e o `chat-agent` também. Como a regra é aplicada na prática?

- A. Disciplina e checklist: o `release-checklist.md` ganha um passo "abrir janela" e outro "fechar janela", e você não faz push nos repositórios do backend nesse intervalo. Nenhum arquivo de CI muda. (Recomendada: a janela é rara, o mantenedor é um só, e a regra já está em `project.md`.)
- B. Uma variável `FREEZE_DEPLOY` no GitHub, uma por repositório do backend: com o valor `1`, o job `deploy` é pulado, mas lint e testes continuam rodando.
- C. Uma GitHub Environment `production` com aprovação manual no job `deploy`, ligada só durante a janela.
- X. Other (please specify)

[Answer]: A
