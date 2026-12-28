# Decisões de tecnologia — U5 u5-web-associacao

Fontes: `inception/units-generation/unit-of-work.md` (unit-of-work), seção "### U5"; `inception/contract-design/contract-summary.md` (contract-summary), contrato 4; `inception/requirements-analysis/requirements.md` (requirements), NFR4, NFR5 e NFR7; `team.md` (Deployment, Code Style e Testing Posture da web); o `runmid-app` atual (Next.js 14.2.21 com App Router, `output: 'standalone'`, `next.config.js` com `headers()`, deploy por `.github/workflows/deploy.yml` com `npm run lint` ou por `scripts/deploy.sh prod`), conferido em 27/dez/2026.

A U5 não traz tecnologia nova: são dois arquivos JSON e uma edição de página no site que já existe.

| Assunto | Decisão | Por quê | Alternativa descartada |
|---|---|---|---|
| Onde ficam | no `runmid-app`, servidos pelo mesmo serviço Next.js no Cloud Run | é o site de `runmind.com.br` (ADR-003); C-T3 | hospedagem separada (bucket, CDN), que seria infraestrutura nova |
| Conteúdo por host | um Route Handler do App Router que lê o cabeçalho `Host` e devolve o JSON do host, com `Content-Type` e `Cache-Control` de NFR2.1 e NFR2.7; `rewrites()` no `next.config.js` liga `/.well-known/<arquivo>` ao handler | um build só serve os dois hosts com conteúdo diferente (NFR2.3); o handler controla os cabeçalhos | arquivos estáticos em `public/.well-known/`, que dão o mesmo conteúdo nos dois hosts e um tipo de conteúdo incerto para o arquivo sem extensão |
| Valores | constantes no código do handler (Team ID, bundle IDs, pacotes e SHA-256), uma por host | são públicos (NFR2.5) e mudam quase nunca | variáveis de ambiente `NEXT_PUBLIC_*`, que espalham a configuração por dois caminhos de deploy |
| Política de privacidade | edição de `src/app/privacy/page.tsx`, como está | é onde a página já vive | — |

## Entrega e confiabilidade

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.1 | Sem o app instalado, ou com os arquivos fora do ar, as páginas `/auth/strava/callback` e `/auth/garmin/callback` da web continuam funcionando como hoje. A U5 não muda essas páginas. | login com Strava e Garmin na web depois do deploy |
| NFR5.1 | `npm run lint` passa (gate do `deploy.yml`). Não há suíte automatizada nova na web (`team.md`). | saída do lint |
| NFR5.2 | A verificação é manual, registrada como itens de UAT ao fim da unidade: os `curl -sI` de NFR2.1 e NFR2.7 nos dois hosts; a Statement List API do Google para os dois pacotes; o retorno de Strava abrindo o app de staging num iPhone e num Android. | itens de UAT anotados |
| NFR7.1 | O deploy da web com a U5 sai antes do primeiro envio às lojas, e os arquivos não mudam durante a janela de rollout (NFR2.6). Se os dois caminhos de deploy estiverem em uso, os dois levam o mesmo código, porque o conteúdo não depende de build-args. | data anotada no plano de lançamento |
| NFR7.2 | **Volta atrás.** Voltar à imagem anterior do Cloud Run tira os arquivos do ar e o app volta a cair na página da web (NFR4.1). Não há dado a desfazer. | revisão |
