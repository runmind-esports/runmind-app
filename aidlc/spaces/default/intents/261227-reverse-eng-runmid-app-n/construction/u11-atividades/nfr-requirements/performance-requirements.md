# Requisitos de desempenho e confiabilidade — U11 u11-atividades

Fontes: `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec), fluxos 1 a 5, "Lista em memória" e casos de borda; `construction/u11-atividades/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), "Erros, tempos limite e repetição"; `inception/domain-design/decisions.md`, ADR-004.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.1 | O Histórico rola sem travar com 500 itens: a lista é preguiçosa e só constrói as linhas visíveis mais uma margem pequena. Meta: rolando os 500 itens no sabor `prod` em modo profile num Android intermediário, no máximo 5% dos quadros passam de 16 ms [assumption]. | Teste de widget com 500 atividades: rola até o fim sem exceção e o número de `ActivityRow` construídas fica abaixo de 60; medição no DevTools registrada no checkpoint da U11 |
| NFR9.2 | A próxima página (30 itens) é pedida quando a rolagem chega a 5 itens do fim. Só há um pedido de página em voo por vez; um pedido repetido é ignorado. | Teste de unidade do `ActivitiesRepository` que dispara `loadMore` 3 vezes seguidas e conta 1 chamada |
| NFR9.3 | Tetos de páginas: o `ensureCoverage` do Dashboard pede no máximo 10 páginas (300 atividades); a Semana pede no máximo 5 páginas por vez e depois oferece [ Carregar ]. | Teste de unidade com um dublê que sempre tem mais páginas: conta 10 chamadas no Dashboard e 5 por toque na Semana |
| NFR9.4 | A lista fica em memória durante a sessão. Só recarrega a partir da página 1 quando a tela Treino abre e a última carga tem mais de 15 minutos, no puxar para atualizar, ou quando a U6 avisa mudança no Strava. Fora disso, trocar de aba não faz chamada de rede. | Teste de unidade com relógio falso (`fake_async`): 14 min = 0 chamadas, 16 min = 1 chamada; trocar de aba = 0 chamadas |
| NFR9.5 | O detalhe mostra na hora as métricas que já vieram da lista, sem esperar rede. O token curto, o detalhe e as zonas são pedidos depois, e detalhe e zonas saem em paralelo. | Teste de widget: com o dublê do Strava sem responder, o resumo aparece no primeiro quadro; teste de unidade confere que detalhe e zonas começam antes de um deles terminar |
| NFR4.1 | Toda chamada tem tempo limite de 30 s, inclusive as do `StravaDetailClient` à API v3 do Strava. Ao estourar, a chamada termina com `timeout`, sem repetição automática. | Teste do `StravaDetailClient` e do `ActivitiesApi` com resposta atrasada além de 30 s |
| NFR4.2 | Nenhum estado da U11 fica sem saída: primeira página com falha → `ErrorState` com [ Tentar de novo ]; falha numa página seguinte → os itens ficam e a linha de erro tem [ Tentar de novo ]; detalhe indisponível → [ Tentar de novo ]; sem Strava → CTA para a W1. | Testes de widget de cada estado da máquina da lista e do detalhe |
| NFR4.3 | Repetição só onde a especificação manda: no 401 da API v3, um pedido novo de token curto e uma repetição; nenhuma outra repetição automática. | Teste do `StravaDetailClient`: 401, 401 → "indisponível" com 2 chamadas ao detalhe e 2 ao token curto |
| NFR4.4 | `STRAVA_NOT_CONNECTED` e `STRAVA_TOKEN_EXPIRED` (401 ou 404) viram `ApiError.providerNotConnected` sem renovar, sem repetir e sem encerrar a sessão. Os outros 401 seguem a regra da U1. | Teste em `api_client_test.dart`: as duas respostas não chamam `POST /api/auth/refresh` e a sessão continua `authenticated`; o teste dos 10 × 401 da U1 continua verde |

## O que não se aplica à U11

- **Abertura a frio (parte de NFR9):** é da U1. A tela Treino não entra no arranque.
- **Carga de servidor:** o `runmid-api` e a API do Strava não mudam (C-T1). O teto de 10 páginas (NFR9.3) também limita quantas chamadas um corredor faz ao abrir o Dashboard.
