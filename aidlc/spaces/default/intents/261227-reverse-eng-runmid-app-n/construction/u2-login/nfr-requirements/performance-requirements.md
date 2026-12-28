# Requisitos de desempenho e confiabilidade do login — U2 u2-login

Fontes: `construction/u2-login/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 7, máquina de estados e casos de borda; `frontend-components.md`; `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 1 (30 s, sem repetição) e "Erros, tempos limite e repetição"; `construction/u1-esqueleto/nfr-requirements/performance-requirements.md`, que já fixa os tempos limite do `ApiClient`.

A U2 não tem lista nem tela pesada. O que conta é a resposta ao toque, o login não ficar preso e o retorno do provedor nunca se perder.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.1 | **Resposta ao toque.** O botão tocado mostra o próprio carregamento no quadro seguinte (≤ 100 ms) e os outros ficam desativados. Um segundo toque, no mesmo ou em outro botão, não faz nada (Fluxo 1). | teste de widget com toque duplo; teste do `LoginController` |
| NFR9.2 | **Sem rede antes do provedor.** `state`, `code_verifier`, `code_challenge` e `nonce` são gerados no aparelho. O navegador ou a folha da Apple abre sem esperar nenhuma chamada ao servidor. | teste de unidade de `StravaAuth`, `GarminAuth` e `AppleAuth` sem `ApiClient` |
| NFR9.3 | **Depois do retorno.** A L4 aparece assim que o retorno é aceito, e a troca do código começa na hora. Do retorno aceito à primeira tela depois do login: p95 ≤ 3 s em 4G [assumption], quase todo tempo do servidor. | medição na rodada em aparelho antes do envio às lojas |
| NFR4.1 | **Nenhum login preso.** Toda tentativa termina em até 5 min no provedor e 30 s na troca. Cancelar volta ao L1 sem mensagem. Erro do provedor, retorno recusado, 5 min sem retorno, 4xx, 5xx, sem rede ou 30 s dão L6 com [ Tentar de novo ] (Fluxo 5, NFR4). | teste do `LoginController` para cada causa, com relógio falso |
| NFR4.2 | **Sem repetição automática.** Nenhuma chamada de login (`/auth/strava`, `/auth/garmin`, `/auth/apple`) é repetida sozinha, nem em 503 (contrato 1). Só o toque em [ Tentar de novo ] recomeça, com `state`, `verifier` e `nonce` novos. | teste com servidor simulado que conta as chamadas |
| NFR4.3 | **Retorno com o app fechado.** Um retorno de Strava ou Garmin que chega no arranque a frio é casado com o fluxo pendente gravado e segue para a troca (U1, R7a). | teste de integração com o fluxo gravado antes do arranque |
| NFR4.4 | **Retorno duplicado.** Se o mesmo retorno chega duas vezes (Universal Link/App Link e o navegador), só um é processado e só uma troca sai. | teste com dois `handleLink` iguais → 1 chamada |
| NFR4.5 | **Arquivos da U5 fora do ar.** O retorno abre a página da web, e o app expira o fluxo em 5 min e mostra L6, sem travar. | teste com relógio falso; caso conferido na rodada em aparelho |
| NFR4.6 | **Reautenticação.** Uma chamada por vez: chamadas simultâneas recebem o mesmo resultado. Cancelar, falhar ou sair com a folha aberta devolve `false` e não deixa a folha aberta (Fluxo 7). | teste do `Reauthenticator` |
| NFR4.7 | **Retorno https a partir do navegador.** O retorno por `https://<WEB_ORIGIN>/auth/<provedor>/callback` abre o app a partir do navegador usado no login, no iOS 15, no iOS atual e no Android 9 e atual. É o primeiro passo da U2, como fatia mínima, antes do detalhe dos outros fluxos. | roteiro em aparelho e simulador, com o resultado anotado no checkpoint da U2 |

## O que não se aplica à U2

- **Abertura a frio e listas com 500 itens (NFR9):** a abertura é da U1; listas são da U8 e da U11.
- **Escala de servidor:** a U2 só chama endpoints que já existem e a rota da U3.
