# Desenho de segurança e de entrega — U5 u5-web-associacao

Fontes: `construction/u5-web-associacao/nfr-requirements/security-requirements.md` (security-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-01, R-02, R-03). A U5 não tem Functional Design: o conteúdo sai de `inception/contract-design/contract-summary.md` (contract-summary), contrato 4, e de `inception/units-generation/unit-of-work.md`, seção U5. Código conferido no `runmid-app` em 27/dez/2026: `next.config.js` (só `headers()` com `no-store` para rotas logadas, incluindo `/auth`; nenhum `rewrites()`), `public/` sem `.well-known`, nenhum `middleware.ts`, `src/app/privacy/page.tsx` com menções a Google Health, Google Fit e Health Connect; serviço de produção `runmind-app` no Cloud Run (`us-central1`).

A U5 é uma unidade `packaging`: dois arquivos de associação servidos pelo site que já existe e uma edição da política de privacidade. Não há servidor novo nem infraestrutura nova.

## Como os arquivos são servidos (NFR2.1, NFR2.7)

```
GET /.well-known/apple-app-site-association --rewrites()--> /api/app-links/aasa
GET /.well-known/assetlinks.json            --rewrites()--> /api/app-links/assetlinks
  Route Handler (GET e HEAD):
    host := header 'host', minúsculo, sem porta
    host em APP_LINKS (runmind.com.br | staging.runmind.com.br)?
      sim -> 200, JSON do host, Content-Type: application/json,
             Cache-Control: public, max-age=3600, X-Content-Type-Options: nosniff
      não -> 404, sem corpo, Cache-Control: no-store
```

<!-- Text fallback: as duas URLs de .well-known são reescritas pelo next.config.js para um Route Handler; ele lê o cabeçalho Host, e para runmind.com.br ou staging.runmind.com.br devolve 200 com o JSON do host, tipo application/json e cache de 1 hora; para qualquer outro host devolve 404 sem corpo e sem cache. -->

- **Arquivos:** `src/app/api/app-links/aasa/route.ts`, `src/app/api/app-links/assetlinks/route.ts` e `src/shared/lib/appLinks.ts` com o mapa `APP_LINKS` [assumption: caminhos fechados no Code Generation].
- **`rewrites()` novo** no `next.config.js`, ao lado do `headers()` atual. As duas URLs não casam com a lista `no-store` (`/auth`, `/chat` e as outras), então os cabeçalhos são só os do handler.
- **Sem redirecionamento:** a resposta é sempre do próprio handler; nenhum `redirect()` nem barra no fim.
- **GET e HEAD:** os dois métodos são exportados no handler, para o `curl -sI` da UAT receber os mesmos cabeçalhos.
- **Arquivo da Apple sem extensão:** a URL pública não tem `.json`; o tipo vem do cabeçalho do handler, não da extensão.

```ts
import { APP_LINKS } from '@/shared/lib/appLinks'

export function GET(request: Request) {
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0]
  const entry = APP_LINKS[host]
  if (!entry) {
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }
  return Response.json(entry.aasa, {
    headers: { 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' },
  })
}
```

## Qual host vale (R-01)

- **Só o cabeçalho `Host`.** `X-Forwarded-Host` é ignorado: quem chama pode mandar esse cabeçalho, e o Cloud Run não o sobrescreve [assumption]. O Cloud Run, com mapeamento de domínio ou com balanceador na frente, entrega o `Host` original do pedido [assumption, conferido na UAT abaixo].
- **Host desconhecido dá 404,** nunca o arquivo de produção. Isso inclui `runmind-app-620849332552.us-central1.run.app`, `www.runmind.com.br` e qualquer `Host` inventado.
- **Se a UAT mostrar que o `Host` chega trocado** (por exemplo, sempre o `*.run.app`), a correção é rever a frente do serviço no Infrastructure Design, não passar a confiar em `X-Forwarded-Host`.

## Conteúdo por host (NFR2.2, NFR2.3, NFR2.4, NFR2.5)

| Host | AASA `appIDs` | `assetlinks.json` |
|---|---|---|
| `runmind.com.br` | `<TEAM_ID>.com.br.runmind.app` | `com.br.runmind.app`, SHA-256 da chave de assinatura do Play (Play App Signing) |
| `staging.runmind.com.br` | `<TEAM_ID>.com.br.runmind.app.staging` | `com.br.runmind.app.staging`, SHA-256 da chave que assina o sabor `staging` |

- **Caminhos (NFR2.2):** o AASA tem só `{"/": "/auth/strava/callback*"}` e `{"/": "/auth/garmin/callback*"}` em `components`. O `assetlinks.json` não tem caminhos (`delegate_permission/common.handle_all_urls`): **no Android, o limite de caminhos vem só do `intent-filter` da U2**, com `android:path` exato para os dois callbacks (R-02).
- **Um app por host (NFR2.3):** cada entrada do mapa tem um app só; nenhum host lista os dois sabores.
- **Identificadores certos (NFR2.4):** o Team ID e os SHA-256 são copiados dos consoles (App Store Connect, Play Console → Integridade do app), não de outro arquivo. Constantes no código, porque são públicos (tech-stack-decisions).
- **Sem segredo (NFR2.5):** o mapa só aceita Team ID, bundle IDs, nomes de pacote e SHA-256 de certificado. Nenhum `client_id` de provedor, chave ou token. Revisão do diff no Code Generation.

## Sem mudança durante o rollout (NFR2.6)

- Os arquivos sobem num deploy da web antes do primeiro envio às lojas. A Apple guarda o AASA no próprio CDN (`app-site-association.cdn-apple.com`), e uma correção demora a chegar aos aparelhos.
- Na janela de rollout, os arquivos e o `rewrites()` não mudam. Um deploy da web por outro motivo na janela leva os mesmos arquivos, sem alteração.
- Os dois caminhos de deploy (`deploy.yml` e `scripts/deploy.sh prod`) levam o mesmo conteúdo, porque nada depende de build-args.
- **Volta atrás:** voltar à revisão anterior do Cloud Run tira os arquivos do ar; o app volta a cair na página de callback da web, que continua funcionando. Não há dado a desfazer.

## Política de privacidade (NFR3.1, NFR3.2, NFR3.3)

- **Antes de publicar:** o mantenedor confere, numa consulta só de leitura ao banco do `runmid-api`, que não há conexões Google Health ativas (`google_tokens`) [assumption: o botão de conectar já está desligado na web]. Com conexões ativas, a edição espera.
- **Edição de `src/app/privacy/page.tsx`:** saem Google Health, Google Fit e Health Connect; muda "Última atualização"; entra uma linha no "Histórico".
- **URL estável:** `/privacy` continua no mesmo caminho, a URL informada nas lojas.

## Itens de UAT (verificação manual, sem suíte automatizada na web)

| # | Verificação | Esperado |
|---|---|---|
| 1 | `curl -sI https://runmind.com.br/.well-known/apple-app-site-association` | 200, sem `Location`, `application/json`, `max-age=3600` |
| 2 | `curl -sI https://runmind.com.br/.well-known/assetlinks.json` | idem |
| 3 | `curl -sI https://runmind-app-620849332552.us-central1.run.app/.well-known/assetlinks.json` | 404 |
| 4 | `curl -sI -H 'Host: exemplo.invalido' https://runmind.com.br/.well-known/assetlinks.json` | 404 (ou recusa da frente antes do app) |
| 5 | `curl -s https://app-site-association.cdn-apple.com/a/v1/runmind.com.br` | o mesmo JSON do item 1 |
| 6 | Statement List API do Google para `com.br.runmind.app` | ligação devolvida |
| 7 | `https://runmind.com.br/chat` aberto no aparelho com o app instalado | abre o navegador, não o app |
| 8 | `curl -sI https://runmind.com.br/privacy` | 200 |
| 9 | Itens 1, 2, 5, 6 e retorno do Strava no iPhone e no Android, para `staging.runmind.com.br` | só depois da decisão abaixo |

## Pontos em aberto

| Item | Decisão de | Efeito |
|---|---|---|
| **Host de staging (R-03):** criar `staging.runmind.com.br` (DNS, mapeamento de domínio e certificado, no Google Cloud) ou tirar o staging do escopo da U5 | mantenedor, antes do Code Generation da U5 | sem o host, a entrada de staging do mapa fica inalcançável, o item 9 da UAT não roda, e o sabor `staging` do app não recebe retorno por link |
| Team ID da Apple e SHA-256 de prod e staging (open item do contrato 4) | mantenedor, antes do Code Generation da U5 | sem eles, os arquivos não podem ser escritos |
