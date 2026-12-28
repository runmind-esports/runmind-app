# Requisitos de desempenho e confiabilidade — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 6 e casos de borda; `construction/u9-plano-triagem/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), "Erros, tempos limite e repetição"; `construction/u1-esqueleto/nfr-requirements/performance-requirements.md` (NFR4.4).

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.5 | Todas as chamadas da U9 (`semana-atual`, `grupo`, `skip`, `triage`, perfil do reteste) usam o limite de 30 s da U1, sem repetição automática. Erro ao abrir o Plano mostra `ErrorState` com [ Tentar de novo ]. | Teste de unidade do `PlanController` com `timeout`, `noConnection` e `server(500)` |
| NFR4.6 | Pular um dia: 204 marca o dia como pulado na hora e relê a semana; falha mostra a faixa de erro com [ Tentar de novo ] e o dia não muda. | Teste de unidade do `PlanController` com 204 e com falha |
| NFR4.7 | Relato de dor: falha (rede, 5xx, 30 s) mantém o texto na tela, só em memória, com [ Tentar de novo ]; nada é repetido sozinho; "Enviar" desativado durante o envio, então toque duplo não gera dois relatos. | Teste de unidade do `TriageController` com falha e com toque duplo (1 chamada só) |
| NFR4.8 | Reteste de 3 km: falha mantém o tempo digitado com [ Tentar de novo ]; sucesso relê o grupo. Se o `GET` do perfil falha, o `POST` não é chamado. | Teste de unidade do `PlanApi.retest3km` com falha no `GET` e no `POST` |
| NFR4.9 | Sem classificação (404 `NOT_CLASSIFIED`) ou semana sem dias leva a G3/G4, com saída para o onboarding ou o reteste; nunca uma tela vazia sem ação. | Teste de unidade do `PlanController` com 404 e com `planoDias` vazio |
| NFR9.2 | Abrir o Plano mostra o esqueleto na hora, antes da resposta; o estado de cada dia (incluindo a pausa guardada) é derivado no aparelho, sem chamada extra. Ler o `PauseMarker` não espera rede. | Teste de widget com a API simulada atrasando 2 s: esqueleto visível no primeiro quadro; contador de chamadas = 1 ao abrir |

## O que não se aplica à U9

- **Listas com 500 itens (NFR9):** a semana tem 7 dias; não há lista paginada.
- **Meta de abertura a frio:** é da U1 (NFR9.1).
- **Carga de servidor:** o backend não muda (C-T1).
