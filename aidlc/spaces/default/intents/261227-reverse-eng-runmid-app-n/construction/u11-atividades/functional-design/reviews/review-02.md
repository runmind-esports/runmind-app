## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:20:42Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/functional-spec.md > Endpoints usados / Fluxo 5 passo 5 | O spec trata como caso especial só o 401 `STRAVA_NOT_CONNECTED` da lista. Em `runmid-api/internal/strava/adapters/handler.go`, `GetAccessToken` responde 404 `STRAVA_NOT_CONNECTED` quando não há conexão, e 401 `STRAVA_TOKEN_EXPIRED` quando a renovação do token falha. O `ApiClient` da U1 (`api_client.dart`, ramo `status == 401`) renova a sessão e, no segundo 401, chama `_session.end(expired)`. Assim, um Strava com token vencido e sem renovação, que é comum, derruba o login do corredor ao abrir o detalhe de uma atividade. O spec também não diz o que o app faz no 404 do token, nem que a falha do token no detalhe nunca pode encerrar a sessão. | Mapear no spec todas as respostas de `/strava/access-token`: 404 `STRAVA_NOT_CONNECTED`, 401 `STRAVA_TOKEN_EXPIRED` e 500. Estender a regra do NetworkCore para que todo 401 com um código `STRAVA_*` vire erro de domínio sem encerrar a sessão. Dizer que o detalhe cai em "Detalhes indisponíveis" ou no CTA conforme o caso. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/functional-spec.md > Fluxo 2 (Gráfico) e Fluxo 3 | O gráfico de 8 semanas pede páginas só "até passar do início do mês", com no máximo 5 páginas de 30 itens. Isso não cobre 8 semanas (cerca de 56 dias). Para o corredor que treina todo dia, as semanas anteriores aparecem como 0 km sem aviso. O teto de 5 páginas por vez também deixa a Semana vazia por engano: "se não houver mais páginas, a semana fica vazia", mas pode ter parado no teto, e o spec não diz o que acontece nesse caso. | Fazer o Dashboard cobrir a janela de 8 semanas (início da segunda-feira mais antiga) em vez do início do mês. Definir o que a tela mostra quando o teto de páginas é atingido sem cobrir a janela, por exemplo "dados parciais" com [ Carregar mais ], e distinguir isso de "sem atividades". | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/functional-spec.md > Máquinas de estados e Fluxo 1 | Falta a transição de erro durante a carga que o Dashboard e a Semana disparam (`ensureCoverage`). O diagrama só cobre `CarregandoMais` para `ErroNaPagina` na lista do Histórico. Não está definido o que Dashboard e Semana mostram quando a página 2 ou 3 falha, nem quando o `STRAVA_API_FAILED` (500) vem na primeira página. Os estados `falhou` e `semStrava` aparecem no diagrama, mas as abas não têm tela e ação definidas para eles. A AC7.1.1 fica sem caminho de erro. | Para cada aba, definir o que aparece em `falhou` e em `erroNaPágina` (totais parciais com aviso e [ Tentar de novo ], ou tela de erro), e acrescentar as transições no diagrama. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/functional-spec.md > Fluxo 5 passo 3 e frontend-components.md > StravaDetailClient | O detalhe chama `https://www.strava.com/api/v3/...` direto, com um "HTTP próprio". Isso fica fora do `ApiClient` (U1) e do contrato 6, e o spec não diz como esse cliente trata os erros do Strava. Ele nomeia o 401 e o 429 como "indisponível", mas não define o limite de tentativas após o 401 (um novo token pode ser negado de novo) nem o que acontece com respostas sem `splits_metric` (atividade manual ou sem GPS) ou sem zonas (conta Strava sem Premium, que devolve 402 ou 403). Esses casos hoje cairiam em "Detalhes indisponíveis" com retry inútil. | Definir o tratamento de cada status do Strava (401 com uma única nova tentativa, 402 e 403 de zonas, 404, 429), e o estado "sem parciais" ou "sem zonas" distinto de "indisponível". Declarar o `StravaDetailClient` como exceção explícita ao contrato 6 ou registrá-lo no contrato. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/functional-spec.md > Atenção ao 401 / frontend-components.md > Ajuste no NetworkCore | `ApiError.notConnected` não existe no contrato 6 (`contract-summary.md`, linha 295 em diante) nem no `api_client.dart` construído. A mudança altera uma unidade já aprovada (U1), e nenhum ponto do contrato de `ApiError` foi atualizado. | Registrar a variante no contrato 6, dizendo que o dono continua sendo a U1, e listar o teste de regressão do `ApiClient` que a U11 passa a exigir. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/functional-spec.md > Fluxo 4 passo 4 e Fluxo 1 passo 3 | A lista fica "guardada em memória durante a sessão" e as três abas a usam. Com 500 itens, o `pace` médio e os totais são recalculados a cada página. Não há regra para quando a lista fica velha, por exemplo ao voltar à aba depois de uma nova corrida sincronizada. Só o puxar para atualizar do Histórico recarrega. | Dizer se Dashboard e Semana também recarregam (puxar para atualizar ou ao reabrir a rota) e quando a lista em memória é descartada. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u11-atividades/functional-design/frontend-components.md > `ActivitiesRepository` (linha da tabela de componentes) | A tabela diz que `ensureCoverage(desde)` vai até 5 páginas. A spec usa teto de 10 páginas para o Dashboard e 5 por vez para a Semana. Um desenvolvedor pode implementar um único teto de 5 e quebrar a cobertura de 8 semanas. | Escrever na tabela que o teto é um parâmetro: 10 no Dashboard e 5 por vez na Semana. | New |

> R-01 Reviewer note: A spec agora cria `ApiError.providerNotConnected` para `STRAVA_NOT_CONNECTED` e `STRAVA_TOKEN_EXPIRED` (401 ou 404), avaliado antes da regra geral do 401, sem renovar nem encerrar a sessão. O `api_client.dart` confirma que hoje todo 401 renova e encerra, então a mudança no `NetworkCore` é necessária e está planejada com testes.

> R-02 Reviewer note: O Dashboard define a cobertura com `ensureCoverage`, teto de 10 páginas e "sem dados" no gráfico, distinto de zero.

> R-03 Reviewer note: Dashboard e Semana têm caminhos de erro: falha parcial com faixa e retry, 500 na primeira página com `ErrorState`, e falha na Semana.

> R-04 Reviewer note: O `StravaDetailClient` é declarado exceção ao contrato 6, com tabela por status (401 com uma repetição, 402/403, 404, 429/5xx/rede, `providerNotConnected`).

> R-05 Reviewer note: A variante `providerNotConnected` e o teste de regressão em `api_client_test.dart` estão registrados.

> R-06 Reviewer note: A regra de lista velha existe: recarga com mais de 15 min, ao puxar para atualizar e em `changes()` da U6.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência manual de `handler.go` | Os códigos `STRAVA_NOT_CONNECTED`, `STRAVA_TOKEN_EXPIRED` e `STRAVA_API_FAILED` existem | As afirmações da spec sobre os códigos batem com o backend |
| Conferência manual de `api_client.dart` | Todo 401 renova e, no repetido, encerra a sessão; não há `providerNotConnected` | Confirma a necessidade da mudança na U1, que a spec planeja |

### Summary

Os seis achados anteriores foram corrigidos. A spec é implementável, o contrato com a U1 está explícito e restou só uma inconsistência menor sobre o teto de páginas.
