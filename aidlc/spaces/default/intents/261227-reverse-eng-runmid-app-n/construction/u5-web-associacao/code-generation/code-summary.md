# Resumo do código — U5 u5-web-associacao

Repositório `runmid-app`, branch `main`, sem commit, sem push e sem deploy. Um push em `main` dispara o deploy, por isso o deploy fica com o mantenedor.

## Arquivos

| Arquivo | Ação | O que faz |
|---|---|---|
| `src/app/well-known/hosts.ts` | criado | Mapa de hosts (`runmind.com.br` e `www.runmind.com.br` → prod; `staging.runmind.com.br` → staging só com `WELL_KNOWN_STAGING=1`; qualquer outro host → nada). Lê e valida `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD` e `ANDROID_CERT_SHA256_STAGING`, monta os dois JSON e a resposta (200 com cabeçalhos, ou 404 `no-store`). |
| `src/app/well-known/aasa/route.ts` | criado | Route Handler `GET`/`HEAD`, `dynamic = 'force-dynamic'`, devolve o AASA do host. |
| `src/app/well-known/assetlinks/route.ts` | criado | Route Handler `GET`/`HEAD`, `dynamic = 'force-dynamic'`, devolve o `assetlinks.json` do host. |
| `next.config.js` | modificado | `rewrites()` novo: `/.well-known/apple-app-site-association` → `/well-known/aasa` e `/.well-known/assetlinks.json` → `/well-known/assetlinks`. O `headers()` ficou como estava. |
| `.env.example` | modificado | As quatro variáveis, só com o nome (sem valor), e a nota de que entram no serviço `runmind-app` do Cloud Run. |
| `scripts/uat-well-known.sh` | criado | Roteiro de UAT em `curl` com os 9 itens do plano. Roda com `bash scripts/uat-well-known.sh <base-url>`. |

Nenhum arquivo do usuário com mudança pendente foi tocado.

## Decisões

- **Só o `Host` conta.** `X-Forwarded-Host` é ignorado (R-01). O nome do host vai para minúsculas e perde a porta antes da comparação.
- **Conteúdo por host:** prod → `<APPLE_TEAM_ID>.com.br.runmind.app` e `com.br.runmind.app`; staging → `<APPLE_TEAM_ID>.com.br.runmind.app.staging` e `com.br.runmind.app.staging`. Um app por host (NFR2.3). O AASA reivindica só `/auth/strava/callback*` e `/auth/garmin/callback*` (NFR2.2); o `assetlinks.json` usa `delegate_permission/common.handle_all_urls`, e no Android o limite de caminhos fica no `intent-filter` da U2.
- **Cabeçalhos do 200:** `Content-Type: application/json`, `Cache-Control: public, max-age=3600`, `X-Content-Type-Options: nosniff` (NFR2.1, NFR2.7). **404:** sem corpo, `Cache-Control: no-store`.
- **Valores vêm do ambiente por nome**, como pede o plano aprovado. O Team ID precisa ter 10 letras maiúsculas ou dígitos. Cada SHA-256 precisa estar no formato `AA:BB:…` (32 pares), e o código aceita uma lista separada por vírgula, para a rotação de chave. Valor ausente ou malformado → 404 e `console.error('Error building …: <VAR> is missing or malformed')`. O código nunca serve um arquivo inválido, e a falha aparece no log do Cloud Run.
- **Variáveis de runtime, não build-args.** São lidas no servidor a cada pedido (`force-dynamic`). Os dois caminhos de deploy (`deploy.yml` com `deploy-cloudrun@v2` e `scripts/deploy.sh prod` com `gcloud run deploy --image`) não usam `--set-env-vars` e mantêm as variáveis que já estão no serviço. Basta configurá-las uma vez.
- **Sem segredo no código (NFR2.5):** só entram Team ID, bundle IDs, nomes de pacote e SHA-256 de certificado.

## Verificação feita

| Comando | Resultado |
|---|---|
| `npm run lint` (base, antes das mudanças) | verde; 6 avisos `@next/next/no-img-element` já existentes |
| `npm run build` (base) | verde |
| `npm run lint` (depois) | verde; os mesmos 6 avisos, nenhum novo |
| `npm run build` (depois) | verde; `ƒ /well-known/aasa` e `ƒ /well-known/assetlinks` dinâmicas |
| UAT local, rodada 1: `npm run start -- -p 3100` com `APPLE_TEAM_ID=ABCDE12345` e SHA-256 fictícios; `bash scripts/uat-well-known.sh http://localhost:3100` | **7 PASS, 0 FAIL, 2 SKIP** |
| UAT local, rodada 2 (prova negativa): `WELL_KNOWN_STAGING=1`, sem `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD=not-a-fingerprint` | o roteiro deu 4 FAIL nos itens 1, 2, 3 e 7, como esperado (ele não passa sempre); o staging devolveu `com.br.runmind.app.staging` com o SHA de staging; o AASA sem Team ID e o assetlinks com SHA inválido deram 404; o log do servidor mostrou 8 linhas `is missing or malformed` |

Os dois servidores foram parados pelo PID (91311 e 91591), e a porta 3100 ficou livre.

### Itens de UAT (registro da fase)

| # | Item | Local (27/dez/2026) |
|---|---|---|
| 1 | AASA 200 com JSON válido (um appID de prod, só os dois callbacks) | PASS |
| 2 | `assetlinks.json` 200 com JSON válido (`com.br.runmind.app`, SHA-256 bem formado) | PASS |
| 3 | HEAD 200 nos dois arquivos | PASS |
| 4 | `Host` trocado → 404, também com `X-Forwarded-Host: runmind.com.br` forjado | PASS |
| 5 | `*.run.app` → 404 nos dois arquivos (localmente, simulado pelo cabeçalho `Host`) | PASS |
| 6 | Nenhum redirecionamento (sem 3xx, sem `Location`) | PASS |
| 7 | Cabeçalhos: `application/json`, `public, max-age=3600`, `nosniff` | PASS |
| 8 | O CDN da Apple devolve o mesmo AASA | SKIP: só depois do deploy |
| 9 | A Digital Asset Links API do Google devolve a ligação de `com.br.runmind.app` | SKIP: só depois do deploy |

Conferido à mão, além do roteiro: `www.runmind.com.br` → 200 (prod); `RunMind.com.br:443` → 200; `staging.runmind.com.br` sem a flag → 404 `no-store`.

## O que não foi executado, e por quê

- **Itens 8 e 9 e o UAT em produção:** dependem do deploy, que é do mantenedor. Depois do deploy, rodar `bash scripts/uat-well-known.sh https://runmind.com.br`. O CDN da Apple pode levar algumas horas para refletir o arquivo novo.
- **Itens de aparelho do security-design** (`/chat` abre o navegador; retorno do Strava no iPhone e no Android; o mesmo para staging): exigem o app instalado (U2/U6) e o deploy. Ficam para a verificação em aparelho.
- **`chmod +x` no roteiro:** o plano não pede. O roteiro roda com `bash scripts/uat-well-known.sh`.

## Desvios e lacunas

- **Política de privacidade fora do plano aprovado (lacuna).** O NFR Design (NFR3.1, NFR3.2) e a história AC12.1.2 pedem que `src/app/privacy/page.tsx` perca Google Health, Google Fit e Health Connect e ganhe uma nova "Última atualização" e uma linha no "Histórico". O plano aprovado não tem esse passo, e ele também depende de o mantenedor conferir antes que não há conexões ativas em `google_tokens`. Por isso não foi feito. Fica `GAP` no `traceability.json` para AC12.1.2, NFR3.1 e NFR3.2. NFR3.3 (`/privacy` continua no ar) está atendido, porque o arquivo não mudou. É preciso decidir: acrescentar o passo ao plano ou adiar com dono.
- **Caminhos e mecanismo diferentes do NFR/Infra Design, seguindo o plano aprovado:** o NFR/Infra Design sugeria `src/app/api/app-links/*` e `src/shared/lib/appLinks.ts`, com os valores como constantes no código. O plano aprovado fixou `src/app/well-known/*` e valores vindos do ambiente; o código segue o plano.
- **`www.runmind.com.br` → prod:** o security-design dizia que `www` daria 404. O plano aprovado (Passo 2) manda que `www` aponte para prod; o código segue o plano. Atenção: se `www` redirecionar para o domínio raiz na frente do Cloud Run, a Apple não segue o redirecionamento, e então só o domínio raiz vale para o app.
- **Rotas internas expostas:** `/well-known/aasa` e `/well-known/assetlinks` também respondem direto (com a mesma regra de host). Isso é inofensivo, porque o conteúdo é público e igual.
- **NFR2.4 (identificadores certos):** o código só valida o formato. Conferir que os valores são os da conta Apple e do Play App Signing é tarefa do mantenedor nos consoles, e o item 9 do UAT confirma o lado Android.
- **Staging:** a decisão R-03 (criar `staging.runmind.com.br` ou não) continua aberta. Sem `WELL_KNOWN_STAGING=1`, o host de staging devolve 404, e nada quebra.

## O que o mantenedor configura antes do deploy

No serviço `runmind-app` do Cloud Run (`us-central1`), uma vez só:

- `APPLE_TEAM_ID`: Team ID da conta Apple do RunMind (App Store Connect → Membership).
- `ANDROID_CERT_SHA256_PROD`: SHA-256 da chave de assinatura do app (Play Console → Integridade do app → Assinatura de apps).
- `ANDROID_CERT_SHA256_STAGING`: SHA-256 da chave que assina o sabor `staging`.
- `WELL_KNOWN_STAGING=1`: só depois que `staging.runmind.com.br` estiver mapeado para o serviço.

Exemplo: `gcloud run services update runmind-app --region us-central1 --update-env-vars APPLE_TEAM_ID=…,ANDROID_CERT_SHA256_PROD=…`. Uma lista de SHA-256 contém vírgulas, então precisa da sintaxe de delimitador do gcloud (`^@^`). Os arquivos sobem antes do primeiro envio às lojas e não mudam durante a janela de rollout (NFR2.6).
