# Entrega — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-design/reliability-design.md` (reliability-design), `performance-design.md` (performance-design), `security-design.md` (security-design), `scalability-design.md` (scalability-design), `observability-design.md` (observability-design) e `logical-components.md` (logical-components); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `team.md` e `project.md` (sem deploy de backend na janela). Código conferido: `runmid-api/.github/workflows/ci.yml` (push em `main` → `go vet`, `go build`, `go test -v -race`, build Docker, push para `gcr.io/runmind-483617/runmid-api`, `deploy-cloudrun@v2` só com a imagem; autenticação por Workload Identity).

O pipeline do `runmid-api` não muda. A U3 só define a ordem dos passos em volta dele.

## Etapas e gates

| # | Etapa | Onde | Gate |
|---|---|---|---|
| 1 | Testes da U3 (verificação de token, cache de chaves, corrida de BR2.4, linha de log) | local e no CI (`go test -race ./...`) | falha bloqueia o deploy |
| 2 | Ensaio da migração numa branch do Neon, com o binário local | local | `ALTER` < 1 s; índices válidos |
| 3 | Teste de carga local (20/s por 60 s) | local | p95 ≤ 300 ms, anotado no checkpoint |
| 4 | Conferir a configuração atual: `gcloud run services describe runmid-api --region us-central1` | local | anota concorrência, máximo de instâncias e conta de serviço |
| 5 | Pôr `APPLE_BUNDLE_IDS` no serviço: `gcloud run services update runmid-api --region us-central1 --update-env-vars "^;^APPLE_BUNDLE_IDS=com.br.runmind.app,com.br.runmind.app.staging"` | local | revisão nova da imagem antiga sobe (ela ignora a variável) |
| 6 | Push em `main` do `runmid-api` | GitHub Actions | lint, testes e deploy verdes |
| 7 | Criar métricas de log, canal, alertas e painel pelo script `gcloud` da U3 | local | `gcloud logging metrics list` e `gcloud monitoring policies list` mostram os itens |
| 8 | Verificação em produção: login Apple real no sabor `staging` e no `prod` (TestFlight); teste dos alertas | aparelho e console | 200 e linha `ok_*` no log; alertas recebidos |

- O passo 5 vem antes do 6 porque o código novo não sobe sem a variável; se a ordem for trocada, a revisão nova falha no arranque e a anterior continua atendendo.
- Tudo de 5 a 8 acontece **antes** do primeiro degrau do rollout; a data entra no plano de lançamento.

## Estratégia de deploy e volta atrás

- **Deploy:** o do Cloud Run (revisão nova recebe 100% quando sobe). A migração roda no arranque, antes de ouvir a porta; se falhar, não há tráfego para a revisão nova.
- **Volta atrás:** `gcloud run services update-traffic runmid-api --region us-central1 --to-revisions <anterior>=100`. Banco não precisa ser desfeito. A variável `APPLE_BUNDLE_IDS` pode ficar.
- **Janela de rollout das lojas:** nenhum push em `main` do `runmid-api` e nenhum `gcloud run services update`/`update-traffic`, inclusive volta atrás (`project.md`). Contorno na janela: 426 no app ou esperar a janela fechar.

## Segredos no pipeline

- O CI autentica por Workload Identity (`WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`), sem chave de conta de serviço.
- `JWT_SECRET` e `DATABASE_URL` seguem no Secret Manager; o CI não os lê. Se o ensaio mostrar que é preciso `DATABASE_URL_DIRECT` (infrastructure-specification.md), ele entra com versão fixa por `--update-secrets` no passo 5.
- Nenhum valor de segredo vai para o repositório, para o log do CI ou para os arquivos de monitoramento.
