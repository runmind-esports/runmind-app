# Especificação de infraestrutura — U5 u5-web-associacao

Fontes: `construction/u5-web-associacao/nfr-design/security-design.md` (security-design) e `reviews/review-01.md` (R-01 a R-03); `construction/u5-web-associacao/nfr-requirements/security-requirements.md` e `tech-stack-decisions.md`; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 4 e open items. A U5 não tem Functional Design (o conteúdo vem do contrato 4). Código conferido em 27/dez/2026 no `runmid-app`: `next.config.js` (só `headers()`, `output: 'standalone'`), sem `src/app/api`, sem `public/.well-known`, sem `middleware.ts`; `src/shared/lib/frontendHost.ts` (`runmind.com.br` e `www.runmind.com.br` são "produção", com login desligado; qualquer outro host tem o app completo); `.github/workflows/deploy.yml` e `scripts/deploy.sh` (serviço `runmind-app`, `us-central1`).

A U5 não cria serviço. Os dois arquivos são servidos pelo serviço `runmind-app` que já atende `runmind.com.br`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Route Handlers do Next.js 14 dentro do contêiner `runmind-app` (Cloud Run, `us-central1`) | tech-stack-decisions; C-T3 |
| Rede | `runmind.com.br` → frente atual do serviço [assumption: mapeamento de domínio do Cloud Run; conferir com `gcloud beta run domain-mappings list --region us-central1`]. Certificado gerenciado pelo Google | NFR2.1 |
| Rotas | `rewrites()` novo: `/.well-known/apple-app-site-association` → `/api/app-links/aasa`; `/.well-known/assetlinks.json` → `/api/app-links/assetlinks` | security-design |
| Renderização | handlers com `export const dynamic = 'force-dynamic'` | o conteúdo depende do `Host`; sem isso o Next pode gerar a resposta no build e servir o mesmo arquivo para qualquer host |
| Cabeçalhos | 200: `Content-Type: application/json`, `Cache-Control: public, max-age=3600`, `X-Content-Type-Options: nosniff`; 404: sem corpo, `Cache-Control: no-store` | NFR2.1, NFR2.7; os caminhos não casam com a lista `no-store` do `headers()` |
| Ambientes | `runmind.com.br` (prod). `staging.runmind.com.br`: **decisão aberta do mantenedor** (abaixo) | R-02 |
| IaC | nenhuma para o prod; se o staging for aprovado, um comando `gcloud` de mapeamento de domínio, com o de remoção ao lado | — |
| Custo | zero novo (mesmo serviço); o staging por mapeamento também não tem custo de recurso | FinOps |

## Forma dos handlers e dos arquivos (R-01)

```ts
import { APP_LINKS, APP_LINK_HEADERS } from '@/shared/lib/appLinks'

export const dynamic = 'force-dynamic'
export function GET(request: Request): Response {
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0]
  const entry = APP_LINKS[host]
  if (!entry) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  return Response.json(entry.aasa, { headers: APP_LINK_HEADERS })
}
export const HEAD = GET // mesmos cabeçalhos; o servidor HTTP não manda corpo em HEAD
```

O handler do `assetlinks` é igual, com `entry.assetlinks`. Formas do JSON (contrato 4):

| Arquivo | Forma |
|---|---|
| AASA | `{"applinks":{"details":[{"appIDs":["<TEAM_ID>.com.br.runmind.app"],"components":[{"/":"/auth/strava/callback*"},{"/":"/auth/garmin/callback*"}]}]}}` |
| `assetlinks.json` | `[{"relation":["delegate_permission/common.handle_all_urls"],"target":{"namespace":"android_app","package_name":"com.br.runmind.app","sha256_cert_fingerprints":["<SHA-256 do Play App Signing>"]}}]` |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Cloud Run `runmind-app` (existente) | servidor web | sem mudança de tamanho nem de variáveis | os dois caminhos de deploy levam o mesmo conteúdo (não depende de build-args) |
| Domínio `runmind.com.br` (frente existente) | DNS e TLS | sem mudança | só o `Host` vale; `X-Forwarded-Host` é ignorado |
| CDN da Apple (`app-site-association.cdn-apple.com`) | cache do AASA | fora do nosso controle | por isso os arquivos não mudam na janela (NFR2.6) |
| Digital Asset Links do Google | verificação do Android | Statement List API | conferência na UAT |

## Decisão aberta: host de staging (R-02)

| Opção | O que exige | Efeito |
|---|---|---|
| A. Criar `staging.runmind.com.br` | mapeamento de domínio do Cloud Run para o mesmo serviço `runmind-app` (`gcloud beta run domain-mappings create --service runmind-app --domain staging.runmind.com.br --region us-central1`), registro DNS indicado pelo comando e certificado gerenciado | o sabor `staging` recebe retorno por link; pelo `frontendHost.ts`, esse host também serve a web completa com login (hoje só produção esconde o login) |
| B. Tirar o staging da U5 | remover a entrada de staging do mapa | o sabor `staging` não volta ao app por link; o item 9 da UAT não roda; testes de link só no `prod` instalado fora da loja (que não verifica, NFR2.4) |

Fica com o mantenedor, antes do Code Generation da U5. Junto com ele: Team ID da Apple e SHA-256 de prod e staging (open item do contrato 4).

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `/.well-known/*` em `runmind.com.br` | U5 | U2, U6 (app) | só leitura pública; um app por host |
| Serviço `runmind-app` | web existente | U5 | a U5 só acrescenta rotas e `rewrites()` |
