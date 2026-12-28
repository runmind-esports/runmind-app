# Requisitos de desempenho e confiabilidade — U7 u7-onboarding

Fontes: `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 4 e casos de borda; `construction/u7-onboarding/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 10 e "Erros, tempos limite e repetição"; `construction/u1-esqueleto/nfr-requirements/` (NFR4.4, NFR9.1).

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.5 | O envio `POST /api/v1/training/profile` usa o limite de 30 s da U1. Falha de rede, 5xx, 4xx ou 30 s leva a O10c com a faixa de erro e [ Tentar de novo ], sem repetição automática; as 10 respostas continuam no rascunho (AC3.1.5). | Teste de unidade do `OnboardingController` com `ApiError.timeout`, `noConnection`, `server(500)` e `invalid`: estado `ErroEnvio`, rascunho intacto, 1 chamada só |
| NFR4.6 | `ProfileGate.hasTrainingProfile()` falha aberta: 200 → `true`, 404 → `false`, qualquer outro erro → `true`. Nunca prende o corredor numa tela de carregamento. | Teste de unidade do `TrainingProfileGate` com 200, 404, 500 e `timeout` |
| NFR4.7 | Falha ou cancelamento da conexão de Strava/Garmin depois do 200 não desfaz o perfil e o fluxo segue para o fim (revelação ou chat). App fechado nessa hora: a guarda leva ao chat. | Teste do `OnboardingController` com retorno `cancelado` e `expirado` do `ProviderReturns` simulado |
| NFR4.8 | App fechado no meio: ao reabrir, a tela abre na primeira pergunta sem resposta, com as anteriores preenchidas. | Teste de unidade do `OnboardingDraft` (retomada) e teste de widget que recria a tela com rascunho de 4 respostas |
| NFR9.2 | Avançar ou voltar entre perguntas não espera rede; a única chamada de rede do fluxo é o envio final (mais a consulta do `ProfileGate` na entrada). A gravação do rascunho roda sem bloquear o "Continuar". | Teste de widget com o `SecureStore` simulado atrasando 500 ms: a próxima pergunta aparece antes da gravação terminar |
| NFR9.3 | O resultado do `ProfileGate` fica em memória por sessão: no máximo 1 `GET /training/profile` por sessão e por `sub`; depois do 200 do envio vira `true` sem nova chamada. | Teste de unidade que conta as chamadas ao `OnboardingApi` em 3 avaliações da guarda e após o envio |

## O que não se aplica à U7

- **Listas com 500 itens (NFR9):** a U7 não tem lista paginada.
- **Meta de abertura a frio:** é da U1 (NFR9.1); a U7 só acrescenta a consulta do `ProfileGate`, que roda depois da primeira tela.
- **Carga de servidor:** o backend não muda (C-T1).
