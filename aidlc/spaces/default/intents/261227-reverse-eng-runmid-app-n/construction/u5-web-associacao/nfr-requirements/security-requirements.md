# Requisitos de segurança e privacidade — U5 u5-web-associacao

Fontes:
- `inception/units-generation/unit-of-work.md` (unit-of-work), seção "### U5": arquivos de associação em `runmind.com.br` e `staging.runmind.com.br` para `/auth/strava/callback` e `/auth/garmin/callback` (ADR-003), e a política de privacidade sem dados de Saúde (ADR-007, FR12.2). A U5 não tem Functional Design; estes requisitos saem dessa seção e do contrato 4;
- `inception/contract-design/contract-summary.md` (contract-summary): contrato 4 e os open items de Team ID, SHA-256 e client ID do Strava;
- `inception/requirements-analysis/requirements.md` (requirements): NFR2, NFR3, FR8.5, FR12.2 e C-O2;
- o `runmid-app` atual, conferido em 27/dez/2026: `public/` sem `.well-known`; `next.config.js` só com cabeçalhos `no-store` para rotas logadas (inclui `/auth`); sem `middleware.ts`; `src/app/privacy/page.tsx` ainda cita Google Health, Google Fit e Health Connect; o app Flutter já declara `applinks:runmind.com.br` (prod) e `applinks:staging.runmind.com.br` (staging).

Os dois arquivos são públicos por natureza. O risco não é vazar algo, e sim reivindicar caminhos demais, servir o arquivo de um jeito que as lojas recusem, ou apontar para o app errado.

## Ameaças consideradas

| Ameaça | Requisito |
|---|---|
| Lojas recusarem a associação (redirecionamento, HTTPS inválido, tipo errado) e o retorno nunca abrir o app | NFR2.1 |
| O app abrir em links que não são de login (ex.: `/chat`) | NFR2.2 |
| O app de staging receber o retorno de produção, ou o contrário | NFR2.3 |
| Um app que não é o nosso declarado como dono | NFR2.4 |
| Arquivo errado ficar no cache das lojas durante o rollout | NFR2.6 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.1 | **Como é servido.** `/.well-known/apple-app-site-association` e `/.well-known/assetlinks.json` respondem 200 direto, sem redirecionamento, por HTTPS com certificado válido, com `Content-Type: application/json`, nos dois hosts. O arquivo da Apple não tem extensão. | `curl -sI` em cada URL dos dois hosts: 200, sem `Location`, tipo `application/json` |
| NFR2.2 | **Só os caminhos de login.** O arquivo da Apple reivindica só `/auth/strava/callback*` e `/auth/garmin/callback*`. O `intent-filter` do app (U2) cobre só esses dois caminhos. Nenhum outro caminho do site abre o app. | revisão do JSON; abrir `https://runmind.com.br/chat` no aparelho com o app instalado abre o navegador |
| NFR2.3 | **Um app por host.** `runmind.com.br` aponta só para `<TEAM_ID>.com.br.runmind.app` e `com.br.runmind.app`; `staging.runmind.com.br` aponta só para `<TEAM_ID>.com.br.runmind.app.staging` e `com.br.runmind.app.staging` (contrato 4). | revisão do JSON de cada host |
| NFR2.4 | **Identificadores certos.** O Team ID é o da conta Apple do RunMind. O `sha256_cert_fingerprints` de produção é o SHA-256 da chave de assinatura do Play (Play App Signing); o de staging é o da chave que assina o sabor `staging` [assumption: o build local de prod para teste instalado fora da loja não abre por App Link, e isso é aceito]. Os valores vêm do App Store Connect e do Play Console, não de uma cópia. | conferência com os consoles anotada no checkpoint; Statement List API do Google (`digitalassetlinks.googleapis.com/v1/statements:list`) devolvendo a ligação para cada pacote |
| NFR2.5 | **Sem segredo.** Os arquivos só levam identificadores públicos (Team ID, bundle IDs, nome do pacote, SHA-256 de certificados). Nenhuma chave, token ou client ID de provedor entra neles. | revisão do diff |
| NFR2.6 | **Sem mudança durante o rollout.** Os arquivos sobem com o deploy da web antes do primeiro envio às lojas e não mudam durante a janela de rollout, porque a Apple guarda o arquivo no próprio CDN e uma correção demora a chegar aos aparelhos (mesmo motivo de C-O2). | data do deploy anotada no plano de lançamento |
| NFR2.7 | **Cache.** As duas URLs respondem com `Cache-Control: public, max-age=3600` [assumption], fora da regra `no-store` das rotas logadas. | `curl -sI` |

## Privacidade (LGPD)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.1 | A política de privacidade (`/privacy`) lista só os dados que o app v1 e a web leem. Saúde saiu da v1 (ADR-007), então as menções a Google Health, Google Fit e Health Connect saem, desde que nenhum canal ainda leia esses dados no dia da publicação [assumption: o botão de conectar Google Health já está desligado na web; contas que já conectaram precisam ser conferidas antes]. | revisão do texto; consulta das conexões Google Health ativas no backend antes do deploy |
| NFR3.2 | A linha "Última atualização" muda, e a mudança entra no "Histórico" da página, como pede o procedimento escrito no próprio arquivo. | revisão do diff |
| NFR3.3 | A política continua no ar em `https://runmind.com.br/privacy`, a URL informada nas lojas (C-R2). | `curl -sI` → 200 |

## Riscos e pontos em aberto

| Item | Efeito | Quem fecha |
|---|---|---|
| Team ID e SHA-256 de prod e staging ainda não informados (open item do contrato 4) | a U5 não pode ser concluída sem eles | mantenedor, antes do Code Generation da U5 |
| `staging.runmind.com.br` aparece no código da web, mas os dois caminhos de deploy em `team.md` só sobem o serviço de produção [assumption] | sem host de staging no ar, o sabor `staging` do app não recebe retorno por link | mantenedor, antes do Code Generation da U5 |
| Sem o app instalado, ou com os arquivos fora do ar | as páginas de callback da web continuam funcionando como hoje; o app expira o fluxo em 5 min (U2) | — |
