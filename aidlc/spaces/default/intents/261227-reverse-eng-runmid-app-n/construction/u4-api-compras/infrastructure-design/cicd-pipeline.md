# Entrega — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-design/reliability-design.md` (reliability-design), `security-design.md` (security-design), `performance-design.md` (performance-design), `scalability-design.md` (scalability-design), `observability-design.md` (observability-design) e `logical-components.md` (logical-components); `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `team.md` e `project.md`. Código conferido: `runmid-api/.github/workflows/ci.yml` (deploy a cada push em `main`, só troca a imagem; Workload Identity).

O pipeline do `runmid-api` não muda. A U4 define a ordem dos passos fora dele, todos antes do primeiro degrau do rollout.

## Etapas e gates

| # | Etapa | Gate |
|---|---|---|
| 1 | Testes da U4, com lojas e Pub/Sub falsos (inclui os 5 testes de concorrência e os do Stripe) — local e `go test -race ./...` no CI | falha bloqueia o deploy |
| 2 | Ensaio do `InitSchema` e `EXPLAIN` das consultas numa branch do Neon | tabelas criadas; consultas usam os índices |
| 3 | Teste de carga local (10/s no `/verify`, 20/s nos webhooks, lojas falsas em 1 s) | p95 de `server_ms` ≤ 300 ms, sem 5xx |
| 4 | Credenciais nas lojas: chave de In-App Purchase na App Store Connect; conta `play-api` e permissões no Play Console; API `androidpublisher` ativada | anotado no plano |
| 5 | Segredos: `gcloud secrets create` + `versions add` dos 5 segredos (valores lidos de arquivo local, nunca na linha de comando nem no git); `secretAccessor` para a conta de execução do Cloud Run | `gcloud secrets versions list` mostra a versão 1 |
| 6 | `gcloud run services update runmid-api --region us-central1 --update-secrets APPSTORE_PRIVATE_KEY=APPSTORE_PRIVATE_KEY:1,...` e `--update-env-vars "^;^APPSTORE_BUNDLE_IDS=...;PUBSUB_PUSH_SERVICE_ACCOUNT=...;<catálogo>"` | revisão da imagem antiga sobe (ela ignora os valores) |
| 7 | Push em `main` do `runmid-api` | CI verde; revisão nova sobe (BR6.1 confere a .p8 e o JSON no arranque) |
| 8 | Pub/Sub: tópico, papel do Play, conta de push, assinatura push com a configuração da especificação | `gcloud pubsub subscriptions describe` confere 60 s, 7 dias, `never` |
| 9 | Play Console: ligar o tópico e mandar a notificação de teste | linha `store_notification` no log |
| 10 | App Store Connect: URLs V2 de produção e sandbox; "Request a Test Notification" | linha `store_notification` no log |
| 11 | Métricas de log, alertas e painel pelo script `gcloud`; teste dos alertas | alertas recebidos |
| 12 | Compra de sandbox de ponta a ponta no iOS e no Android (com a U12) | `/verify` 200 `ok_active`, `environment=sandbox` |

- Os passos 8 a 10 vêm depois do 7 para que as lojas não mandem notificações para uma rota que ainda não existe (seriam reenviadas, mas sujam o alerta).
- A cota da Play Developer API é conferida no passo 4 e anotada (NFR9.16).

## Estratégia de deploy e volta atrás

- **Deploy:** revisão nova do Cloud Run; segredo errado ou faltando → a revisão não sobe e a anterior segue (BR6.1, versão fixa).
- **Volta atrás:** `gcloud run services update-traffic runmid-api --region us-central1 --to-revisions <anterior>=100`. Tabelas novas ficam; as lojas recebem 404 nos webhooks e reenviam. Pub/Sub e consoles das lojas não precisam mudar.
- **Remoção completa (se a U4 sair do produto):** apagar a assinatura e o tópico, desligar as URLs nas lojas, desativar as versões dos segredos e apagar as contas de serviço — cada comando ao lado do de criação no script.
- **Janela de rollout:** nenhum push em `main`, nenhum `services update`, nenhuma mudança no Pub/Sub, nos segredos ou nos consoles das lojas.

## Segredos e rotação

- Versão fixa no `--update-secrets`; nunca `latest` para os segredos da U4.
- **Rotação, sempre fora da janela:** chave nova na loja → `versions add` → `services update` com a versão nova → `/verify` de sandbox → revogar a chave antiga e `versions disable` da antiga 24 h depois.
- O CI não lê nenhum desses segredos; só o Cloud Run, em execução.
