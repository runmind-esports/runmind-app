# Requisitos de desempenho e confiabilidade das integrações — U6 u6-integracoes

Fontes: `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 4, máquina de estados do cartão e casos de borda; `frontend-components.md`; `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 8 e "Erros, tempos limite e repetição"; `construction/u1-esqueleto/nfr-requirements/performance-requirements.md`, que fixa os 30 s do `ApiClient`; o `runmind-app-flutter` atual, onde o `ProviderReturns` guarda um fluxo pendente por vez ("register overwrites the stored flow"), conferido em 27/dez/2026.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.1 | **Abrir a aba.** Os dois cartões aparecem com esqueleto no primeiro quadro da aba, e os dois status são pedidos em paralelo. Com a rede normal, os dois cartões mostram o estado em p95 ≤ 2 s em 4G [assumption]. | teste do controlador que confere as duas chamadas saindo juntas; medição na rodada em aparelho |
| NFR9.2 | **Uma busca por sessão.** O `IntegrationStatus` busca os dois status uma vez por sessão. Chamadas simultâneas de U7, U8 e U11 antes da resposta esperam a mesma busca. Depois, `isConnected` e `anyConnected` respondem da memória, sem rede. | teste com 5 chamadas simultâneas → 1 chamada por provedor |
| NFR9.3 | **Resposta ao toque.** O cartão tocado vai para Conectando no quadro seguinte (≤ 100 ms); um toque repetido enquanto está Conectando é ignorado. | teste de widget com toque duplo |
| NFR4.1 | **Nenhum cartão preso.** Toda ação termina: 5 min sem retorno do provedor, 30 s em Conectando depois do retorno, 30 s no `DELETE` e 30 s no status. Cada fim de erro leva a Falhou com "Tentar de novo" (NFR4). | teste do `IntegrationController` para cada causa, com relógio falso |
| NFR4.2 | **"Tentar de novo" repete a última ação.** Em Falhou depois de conectar, recomeça a conexão com `state` e `verifier` novos; depois de desconectar, repete o `DELETE`; depois do status, pede o status. Nenhuma ação é repetida sozinha. | teste do controlador; servidor simulado que conta as chamadas |
| NFR4.3 | **O servidor decide o estado.** O cartão só fica Conectado ou Desconectado depois de reler o status e ele confirmar. Uma troca 200 com status `false` dá Falhou. | teste com troca 200 e status `false` |
| NFR4.4 | **Cartões independentes.** A falha ou a espera de um cartão não muda o outro. Os dois provedores podem estar conectando ao mesmo tempo, com um fluxo pendente por provedor no `ProviderReturns`. | teste com Strava em Falhou e Garmin em Conectando |
| NFR4.5 | **Retorno com o app fechado.** Um retorno de `connect` que chega no arranque a frio é casado com o fluxo gravado e segue para a troca, como no login (U2). | teste de integração com o fluxo gravado antes do arranque |
| NFR4.6 | **Arquivos da U5 fora do ar.** O retorno abre a página da web, o fluxo expira em 5 min e o cartão vai para Falhou, sem travar. | teste com relógio falso |

## O que não se aplica à U6

- **Abertura a frio e listas com 500 itens (NFR9):** a abertura é da U1; a U6 tem dois cartões.
- **Escala de servidor:** a U6 só chama endpoints que já existem; o backend não muda (C-T1).
