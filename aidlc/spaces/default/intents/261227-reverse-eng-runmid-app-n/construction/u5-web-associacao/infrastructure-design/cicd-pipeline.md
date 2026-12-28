# Entrega — U5 u5-web-associacao

Fontes: `construction/u5-web-associacao/nfr-design/security-design.md` (security-design) e `reviews/review-01.md`; `construction/u5-web-associacao/nfr-requirements/tech-stack-decisions.md` (NFR5.1, NFR5.2, NFR7.1, NFR7.2); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `team.md` (dois caminhos de deploy da web, sem suíte automatizada, UAT por fase). Código conferido: `.github/workflows/deploy.yml` (push em `main` fora de `.planning/**`, `*.md`, `.claude/**` → `npm ci`, `npm run lint`, build Docker com 6 build-args, push para `gcr.io/runmind-483617/runmind-app`, `deploy-cloudrun@v2`); `scripts/deploy.sh prod` (build local, sem lint).

## Etapas e gates

| # | Etapa | Gate |
|---|---|---|
| 1 | Mantenedor informa Team ID e SHA-256 (prod; staging se a opção A for escolhida) e decide o host de staging | sem isso, a U5 não começa o código |
| 2 | Antes da edição de `/privacy`: consulta só de leitura às conexões Google Health ativas (`google_tokens`) | com conexões ativas, a edição da política espera |
| 3 | `npm run lint` e `npm run build` locais | falha bloqueia |
| 4 | Push em `main` (caminho preferido, roda o lint) ou `./scripts/deploy.sh prod` | deploy verde |
| 5 | UAT 3 e 4 logo depois do primeiro deploy (R-03) | 404 nos dois |
| 6 | UAT 1, 2, 5, 6, 7, 8 (e 9 se houver staging), anotadas como itens de UAT da unidade | todos como esperado |
| 7 | Data do deploy no plano de lançamento | antes do primeiro envio às lojas |

- Se a opção A for escolhida, o mapeamento de `staging.runmind.com.br` e o DNS são feitos antes do passo 4 (o certificado gerenciado pode levar algumas horas para sair).
- O conteúdo não depende de build-args, então os dois caminhos de deploy dão o mesmo resultado.

## Estratégia de deploy e volta atrás

- **Deploy:** revisão nova do Cloud Run com 100% do tráfego, como hoje.
- **Volta atrás:** `gcloud run services update-traffic runmind-app --region us-central1 --to-revisions <anterior>=100`. Os arquivos saem do ar e o app volta a cair nas páginas de callback da web, que seguem funcionando. Nada a desfazer.
- **Janela de rollout:** os arquivos e o `rewrites()` não mudam. Um deploy da web por outro motivo na janela leva os mesmos arquivos; antes dele, conferir no diff que `src/shared/lib/appLinks.ts` e as rotas de `app-links` não mudaram.

## Segredos

- Nenhum. O mapa só tem identificadores públicos (Team ID, bundle IDs, pacotes, SHA-256). Revisão do diff no Code Generation (NFR2.5).
