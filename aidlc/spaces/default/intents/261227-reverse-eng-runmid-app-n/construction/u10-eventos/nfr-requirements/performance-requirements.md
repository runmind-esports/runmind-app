# Requisitos de desempenho e confiabilidade — U10 u10-eventos

Fontes: `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 3, máquina de estados e casos de borda; `construction/u10-eventos/functional-design/frontend-components.md` (frontend-components), `EventsController` e `EventsApi`; `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6 e "Erros, tempos limite e repetição"; `construction/u1-esqueleto/nfr-requirements/performance-requirements.md` (NFR4.4).

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.5 | `GET /api/v1/events` usa o limite de 30 s da U1, sem repetição automática. Qualquer `ApiError` na primeira carga leva a Erro com "Tentar novamente"; `unauthorized` e `upgradeRequired` ficam com a U1. | Teste de unidade do `EventsController` com `timeout`, `noConnection`, `server(500)` e resposta ilegível |
| NFR4.6 | Atualizar (puxar) com falha mantém a lista ou o vazio anterior e mostra a faixa `StatusBanner` com "Tentar novamente". | Teste de unidade do `EventsController` em `loaded` e em `empty` com falha no refresh |
| NFR4.7 | Um item com `eventDate` ilegível é ignorado e o resto da lista aparece; a lista não falha inteira por um item. | Teste de unidade do `EventsApi.list()` com 3 itens, um com data inválida |
| NFR4.8 | No máximo 1 busca em andamento: puxar ou tocar de novo durante uma busca não dispara outra chamada. Sair da tela cancela a chamada, e nada é mostrado depois. | Teste de unidade com contador de chamadas e com `dispose` durante a busca (`CancelToken` cancelado) |
| NFR9.2 | O skeleton aparece no primeiro quadro, antes da resposta. A lista é construída sob demanda (`ListView.builder`), e a capa é decodificada na largura do card (`cacheWidth`), nunca no tamanho original. | Teste de widget com a API simulada atrasando 2 s (skeleton no primeiro quadro) e conferência do `ImageProvider` redimensionado |

## O que não se aplica à U10

- **Listas com 500 itens (NFR9):** a lista vem pronta do servidor, só com eventos ativos e futuros, sem paginação; não se espera volume perto disso [assumption]. A construção sob demanda (NFR9.2) já cobre um volume maior.
- **Meta de abertura a frio:** é da U1 (NFR9.1).
- **Carga de servidor:** o endpoint não muda (C-T1).
